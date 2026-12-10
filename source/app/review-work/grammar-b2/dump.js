const r=JSON.parse(require("fs").readFileSync("../../raw/grammar-b2.json","utf8"));
const [s,e]=process.argv.slice(2).map(Number);
r.slice(s,e).forEach((x,i)=>{console.log(`\n##### [${s+i}] ${x.id} | ${x.title}\nGOAL ${x.goal}\nINTRO ${x.intro}`);
x.points.forEach((p,j)=>{console.log(`P${j} ${p.h}\n${p.body}`);p.ex.forEach(e=>console.log(`  - ${e.en} / ${e.ja}`))});
x.mistakes.forEach((m,j)=>console.log(`M${j} NG ${m.ng} | OK ${m.ok} | ${m.why}`));
x.drills.forEach((d,j)=>{if(d.t=="mc")console.log(`D${j} mc ${d.q} ${JSON.stringify(d.c)} a=${d.a} | ${d.why}`);else if(d.t=="order")console.log(`D${j} order ${d.ja} => ${d.en} | ${d.why}`);else console.log(`D${j} ${d.t} ${d.q||d.ja} => ${JSON.stringify(d.a)} | ${d.why}`)})})
