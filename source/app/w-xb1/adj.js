const fs=require('fs');
const f={1:'refund recommendation despite whenever delete scare annoyed awkward frustrated messy ridiculous personally description',
2:'disappoint embarrass organized generally properly gather misunderstanding',
4:'admission aisle combination currency deposit gap graduation introduction proof unlike decorate invest humid',
5:'accountant cancellation certificate confirmation criticism customs comparison headline retirement rumor supervisor bleed dig lean entertain'};
const fm={};for(const k in f)f[k].split(' ').forEach(w=>fm[w]=k);
const nont=new Set('attraction improvement reaction passion payment requirement overtime promotion afterward accidentally decorate invest injure offend surround ideal impressed delighted fascinating currently slightly'.split(' '));
let nf=0,nn=0;
for(let i=1;i<=6;i++){const fn=__dirname+`/s${i}.txt`;
 const out=fs.readFileSync(fn,'utf8').split('\n').filter(Boolean).map(l=>{const p=l.split('|');
  if(fm[p[0]]){p[6]=fm[p[0]];nf++} if(nont.has(p[0])){if(!p[8])throw p[0];p[8]='';nn++}
  if(p[0]==='workplace'){p[4]='Good communication is important in any workplace, large or small.';p[5]='規模の大小にかかわらず、どんな職場でも良い意思疎通は大切だ。'}
  return p.join('|')});
 fs.writeFileSync(fn,out.join('\n')+'\n');}
console.log(nf,nn);
