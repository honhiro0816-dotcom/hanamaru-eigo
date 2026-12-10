const fs=require('fs');
function fix(f,edits){const p=__dirname+'/../../raw/'+f;const r=JSON.parse(fs.readFileSync(p,'utf8'));const n=r.length;
for(const [w,k,from,to] of edits){const x=r.find(y=>y.w===w);if(!x||!x[k].includes(from))throw new Error(w);x[k]=x[k].replace(from,to);}
fs.writeFileSync(p,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
const c=JSON.parse(fs.readFileSync(p,'utf8'));console.log(f,c.length===n,c.length,new Set(c.map(x=>x.w)).size);}
fix('words-c1-1.json',[
['ensue','exja','しばらく混乱が続いた。','少しの間、混乱が起きた。'],
['adverse','nt','必ず名詞の前で使います。','ふつう名詞の前で使います。']]);
fix('words-c1-2.json',[
['withhold','exja','遺族','家族'],
['inundate','ja','殺到する、水浸しにする','(大量に) 押し寄せる、水浸しにする']]);
