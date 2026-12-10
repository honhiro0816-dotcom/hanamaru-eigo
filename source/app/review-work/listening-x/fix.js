const fs=require("fs");const dir="raw/";
const load=f=>JSON.parse(fs.readFileSync(dir+f,"utf8"));
const ser=r=>'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n';
const files={a:"listening-x-a.json",b:"listening-x-b.json",c:"listening-x-c.json"};
const D={};for(const k in files){D[k]=load(files[k]);console.log(k,"roundtrip-identical:",ser(D[k])===fs.readFileSync(dir+files[k],"utf8"));}
const rec=(k,id)=>D[k].find(x=>x.id===id);
function rep(obj,key,from,to){if(!obj[key].includes(from))throw new Error("not found: "+from);obj[key]=obj[key].replace(from,to);}
rep(rec("a","l-a2-hair-salon").phrases[5],"nt","How do you think? とは言いません。","この意味では How do you think? とは言いません。");
rep(rec("b","l-b2-weather-traffic").phrases[3],"nt","距離と一緒に使います。","距離と一緒に使うこともよくあります。");
rep(rec("c","l-c2-polite-refusal").lines[11],"ja","ずっとお役に立てると本気で思うの。","ずっと皆さんのためになると本気で思うの。");
rep(rec("c","l-c1-documentary-ferry").phrases[5],"nt","この状態が長くは続かないという含みがあります。","この先は変わるかもしれないという含みがあります。");
for(const k in files)fs.writeFileSync(dir+files[k],ser(D[k]));
const exp={a:10,b:10,c:8};
for(const k in files){const r=load(files[k]);let bad=0;r.forEach(x=>x.qs.forEach(q=>{if(!(Number.isInteger(q.a)&&q.a>=0&&q.a<q.c.length&&q.c.length===4))bad++;}));console.log(k,r.length,r.length===exp[k],"badA:",bad,"ids:",new Set(r.map(x=>x.id)).size);}
