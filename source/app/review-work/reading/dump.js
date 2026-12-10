const fs=require('fs');const f=process.argv[2];const r=JSON.parse(fs.readFileSync(f));
const from=+process.argv[3]||0,to=+process.argv[4]||r.length;
r.slice(from,to).forEach((x,i)=>{console.log(`\n### [${from+i}] ${x.id} ${x.level} ${x.title} / ${x.jaTitle}`);
for(const k of Object.keys(x)) if(!['id','level','title','jaTitle','paras','gloss','qs'].includes(k)) console.log(' '+k+': '+JSON.stringify(x[k]));
(x.paras||[]).forEach((p,j)=>{console.log(`P${j} `+(typeof p==='string'?p:p.en+'\n  JA '+p.ja));});
console.log('GLOSS '+JSON.stringify(x.gloss));
(x.qs||[]).forEach((q,j)=>{console.log(`Q${j} ${q.q}\n   `+q.c.map((c,k)=>(k===q.a?'*':'')+k+')'+c).join(' | ')+`\n   why: ${q.why}`+Object.keys(q).filter(k=>!['q','c','a','why'].includes(k)).map(k=>` ${k}:${JSON.stringify(q[k])}`).join(''));});});
console.log(r.length)
