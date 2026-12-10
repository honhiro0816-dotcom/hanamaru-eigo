const r=JSON.parse(require("fs").readFileSync("raw/grammar-c2.json"));
const [s,e]=process.argv.slice(2).map(Number);
r.slice(s,e).forEach((l,i)=>{console.log(`\n##### [${s+i}] ${l.id} | ${l.title}\nGOAL ${l.goal}\nINTRO ${l.intro}`);
l.points.forEach((p,j)=>{console.log(`P${j} ${p.h}\n${p.body}`);p.ex.forEach(x=>console.log(`   - ${x.en} | ${x.ja}`))});
l.mistakes.forEach((m,j)=>console.log(`M${j} NG ${m.ng} | OK ${m.ok} | ${m.why}`));
l.drills.forEach((d,j)=>{if(d.t=="mc")console.log(`D${j} mc ${d.q}\n   ${d.c.map((c,k)=>(k==d.a?"*":"")+k+") "+c).join(" / ")}\n   why ${d.why}`);
else if(d.t=="order")console.log(`D${j} order ${d.ja} | ${d.en} | ${d.why}`);
else console.log(`D${j} ${d.t} ${d.q||d.ja}\n   ${JSON.stringify(d.a)}\n   why ${d.why}`)})})
