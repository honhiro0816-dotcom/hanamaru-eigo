const fs=require('fs');
function load(f){return JSON.parse(fs.readFileSync(f,'utf8'));}
function save(f,r){fs.writeFileSync(f,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');}
function rep(r,id,pi,key,from,to){const x=r.find(y=>y.id===id);const s=x.paras[pi][key];if(!s.includes(from))throw new Error('nf '+id+' '+from);x.paras[pi][key]=s.replace(from,to);}
let f='raw/reading-c.json',r=load(f),n=r.length;
rep(r,'r-c1-language-loss',2,'en','inferred it.  These','inferred it. These');
rep(r,'r-c1-body-clock',1,'en','People kept in constant dim light, go on','People kept in constant dim light go on');
rep(r,'r-c1-zombie-projects',0,'ja','その開始予定日は','その公開予定日は');
rep(r,'r-c1-recipe-cards',3,'ja','彼らが受け継がないのは、私の手書きの跡を示すものです。','彼らがほとんど受け継がないのは、私の手書きの跡を示すものです。');
if(r.length!==n)throw 1;save(f,r);
f='raw/reading-b.json';r=load(f);n=r.length;
rep(r,'r-b2-meeting-memo',1,'ja','そしてその多くは短い文書での報告に','そしてそのうちのかなりの数は短い文書での報告に');
save(f,r);
for(const g of ['a','b','c']){const q=load('raw/reading-'+g+'.json');let bad=0;q.forEach(x=>x.qs.forEach(k=>{if(!(k.a>=0&&k.a<k.c.length&&k.c.length===4))bad++}));console.log(g,q.length,'bad',bad,new Set(q.map(x=>x.id)).size);}
