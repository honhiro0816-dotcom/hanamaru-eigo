const r=JSON.parse(require('fs').readFileSync(__dirname+'/../../raw/grammar-c1.json'));
const i=+process.argv[2];const x=r[i];
let o=[];
o.push(`### ${i} ${x.id} | ${x.title}\nGOAL ${x.goal}\nINTRO ${x.intro}`);
for(const k of Object.keys(x)) if(!['id','lv','title','goal','intro','points','mistakes','drills'].includes(k)) o.push(k+': '+JSON.stringify(x[k]));
x.points.forEach((p,j)=>{o.push(`P${j} ${p.h}\n${p.body}`);(p.ex||[]).forEach(e=>o.push(`  - ${e.en} | ${e.ja}`));for(const k of Object.keys(p)) if(!['h','body','ex'].includes(k)) o.push(k+JSON.stringify(p[k]))});
(x.mistakes||[]).forEach((m,j)=>o.push(`M${j} `+JSON.stringify(m)));
(x.drills||[]).forEach((d,j)=>o.push(`D${j} `+JSON.stringify(d)));
console.log(o.join('\n'));
