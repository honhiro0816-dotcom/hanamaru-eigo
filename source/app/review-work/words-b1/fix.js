const fs=require("fs");
const fixes={
 "raw/words-b1-1.json":{appreciate:{nt:"目的語はふつう人ではなく、してもらった物事。I appreciate your help / I appreciate it の形が基本。"}},
 "raw/words-b1-2.json":{
  refuse:{nt:"refuse to do (～するのを拒む)。きっぱり断る感じなので、誘いを丁寧に断るときは decline を使います。"},
  whether:{nt:"if (～かどうか) と似ていますが、whether to do や、直後に or not を続ける whether or not ～ の形は whether しか使えません。"}}
};
for(const f in fixes){
 const r=JSON.parse(fs.readFileSync(f,"utf8"));const n=r.length;
 for(const w in fixes[f]){const x=r.find(y=>y.w===w);if(!x)throw w;Object.assign(x,fixes[f][w]);}
 fs.writeFileSync(f,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
 const c=JSON.parse(fs.readFileSync(f,"utf8"));console.log(f,c.length===n,c.length,new Set(c.map(x=>x.w)).size);
}
