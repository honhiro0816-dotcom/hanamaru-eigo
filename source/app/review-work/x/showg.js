const fs=require('fs');
const r=JSON.parse(fs.readFileSync('raw/grammar-x-ukus.json'));
r.forEach((x,i)=>{console.log(`\n=== [${i}] ${x.id} ${x.lv} ${x.title}\ngoal: ${x.goal}\nintro: ${x.intro}`);
x.points.forEach((p,j)=>{console.log(`-- P${j} ${p.h}\n${p.body}`);p.ex.forEach(e=>console.log(`   ex: ${e.en} | ${e.ja}`))});
x.mistakes.forEach((m,j)=>console.log(`M${j} NG: ${m.ng} | OK: ${m.ok} | ${m.why}`));
x.drills.forEach((d,j)=>console.log(`D${j} `+JSON.stringify(d)));});
