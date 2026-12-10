const fs=require("fs");
function run(f,fixes){const p="raw/"+f;const r=JSON.parse(fs.readFileSync(p));const n=r.length;
for(const [w,k,from,to] of fixes){const x=r.find(y=>y.w===w);if(!x||!x[k].includes(from))throw new Error("miss "+w);x[k]=x[k].replace(from,to);}
fs.writeFileSync(p,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
const c=JSON.parse(fs.readFileSync(p));if(c.length!==n)throw 1;console.log(f,c.length,new Set(c.map(x=>x.w)).size);}
run("words-b2-1.json",[["confess","nt","恋愛の「告白」には使いません。","日本語の「(好きだと) 告白する」は confess だけでは表せず、tell her how I feel などと言います。"]]);
run("words-b2-2.json",[["parallel","ipa","ˈperəlel","ˈpærəlel"],["transparent","ipa","trænsˈperənt","trænsˈpærənt"],["ratio","nt","「レイショウ」","「レイシオウ」"]]);
