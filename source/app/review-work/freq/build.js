// usage: node build.js LEVEL  — merges LEVEL-*.txt (lines "word=N", later files override) and validates
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..');
const lv=process.argv[2];
const words=JSON.parse(fs.readFileSync(path.join(root,'data','words-'+lv+'.json'),'utf8')).map(x=>x.w);
const set=new Set(words);const m={};const errs=[];
for(const f of fs.readdirSync(__dirname).filter(f=>f.startsWith(lv+'-')&&f.endsWith('.txt')).sort()){
  const seen=new Set();
  for(const line of fs.readFileSync(path.join(__dirname,f),'utf8').split('\n')){
    if(!line.trim())continue;
    if(/^@[1-5] /.test(line)){const n=Number(line[1]);for(const w0 of line.slice(3).split(' | ')){const w=w0.trim();if(!w)continue;if(!set.has(w))errs.push(f+': unknown '+JSON.stringify(w));if(seen.has(w))errs.push(f+': dup '+w);seen.add(w);m[w]=n;}continue;}
    const i=line.lastIndexOf('=');const w=line.slice(0,i),n=Number(line.slice(i+1));
    if(!set.has(w))errs.push(f+': unknown '+JSON.stringify(w));
    if(![1,2,3,4,5].includes(n))errs.push(f+': bad value '+line);
    if(seen.has(w))errs.push(f+': dup '+w);seen.add(w);
    m[w]=n;}
}
const miss=words.filter(w=>!(w in m));if(miss.length)errs.push('missing '+miss.length+': '+miss.slice(0,40).join(' ; '));
const out={};for(const w of words)if(w in m)out[w]=m[w];
const c=[0,0,0,0,0,0];for(const w in out)c[out[w]]++;
const pct=c.slice(1).map(x=>(100*x/words.length).toFixed(1)+'%');
const ok=!errs.length&&Object.keys(out).length===words.length&&c.slice(1).every(x=>x/words.length>=0.12&&x/words.length<=0.28);
console.log(lv,words.length,c.slice(1).join('/'),pct.join(' '),ok?'OK':'NG');
errs.forEach(e=>console.log('  '+e));
if(!errs.length)fs.writeFileSync(path.join(root,'raw','freq-'+lv+'.json'),JSON.stringify(out,null,0).replace(/","/g,'",\n"'));
