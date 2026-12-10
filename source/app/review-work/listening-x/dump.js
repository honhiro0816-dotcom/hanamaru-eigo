const r=JSON.parse(require("fs").readFileSync(process.argv[2],"utf8"));
const o=[];
for(const x of r){o.push("\n=== "+x.id+" "+x.lv+" "+x.title+" | "+x.titleEn+"\nSCENE: "+x.scene);x.lines.forEach((l,i)=>o.push(i+" "+l.sp+" "+l.role+" | "+l.en+"\n     "+l.ja));x.phrases.forEach((p,i)=>o.push("P"+i+" "+p.en+" | "+p.ja+" | "+(p.nt||"")));x.qs.forEach((q,i)=>o.push("Q"+i+" "+q.q+" "+JSON.stringify(q.c)+" "+q.a+" | "+q.why));}
require("fs").writeFileSync(process.argv[3],o.join("\n"));
