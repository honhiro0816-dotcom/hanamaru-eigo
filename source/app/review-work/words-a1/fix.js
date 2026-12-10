const fs=require('fs');const p='raw/words-a1-2.json';
const r=JSON.parse(fs.readFileSync(p,'utf8'));const n=r.length;const ids=r.map(x=>x.w).join();
const g=w=>r.find(x=>x.w===w);
g('more').pos='det';
g('play').nt='スポーツは the を付けずに play tennis、楽器は the を付けて play the piano と言います。';
g('some').nt='ふつう肯定文で使い、否定文や疑問文では any を使います。ただし、物をすすめたり頼んだりする疑問文では some を使います (Do you want some tea?)。';
if(r.length!==n||r.map(x=>x.w).join()!==ids)throw 1;
fs.writeFileSync(p,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
for(const f of ['1','2']){const a=JSON.parse(fs.readFileSync('raw/words-a1-'+f+'.json','utf8'));console.log(f,a.length,new Set(a.map(x=>x.w)).size)}
