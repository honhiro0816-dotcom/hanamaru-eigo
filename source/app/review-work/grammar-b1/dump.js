const r=JSON.parse(require("fs").readFileSync(__dirname+"/../../raw/grammar-b1.json","utf8"));
const i0=+process.argv[2],i1=+process.argv[3];
r.slice(i0,i1).forEach((x,i)=>{
console.log(`\n##### [${i0+i}] ${x.id} | ${x.title} | ${x.goal}\nINTRO ${x.intro}`);
x.points.forEach((p,j)=>{console.log(`P${j} ${p.h}: ${p.body}`);p.ex.forEach(e=>console.log(`   - ${e.en} | ${e.ja}`))});
x.mistakes.forEach((m,j)=>console.log(`M${j} NG ${m.ng} | OK ${m.ok} | ${m.why}`));
x.drills.forEach((d,j)=>{
 if(d.t=="mc")console.log(`D${j} mc ${d.q} ${d.c.map((c,k)=>(k==d.a?"*":"")+c).join(" / ")} | ${d.why}`);
 else if(d.t=="order")console.log(`D${j} order ${d.ja} => ${d.en} | ${d.why}`);
 else console.log(`D${j} ${d.t} ${d.q||d.ja} => ${JSON.stringify(d.a)} | ${d.why}`);
 const ks=Object.keys(d).join(",");console.log("     keys:"+ks)});
});
