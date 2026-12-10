const fs=require('fs');const p='/tmp/claude-0/s/836510116947/scratchpad/eigo/raw/words-x-c2-2.json';
const r=JSON.parse(fs.readFileSync(p,'utf8'));const n0=r.length;
const m=Object.fromEntries(r.map(x=>[x.w,x]));let n=0;
function rep(w,k,a,b){if(!m[w][k].includes(a))throw new Error(w+' '+k);m[w][k]=m[w][k].replace(a,b);n++;}
rep('leviathan','ex','The start-up is now','The former start-up is now');
rep('leviathan','exja','その新興企業は今や','かつての新興企業は今や');
rep('no-brainer','nt','という意味で、ほめ言葉です。','という意味です。');
rep('tchotchke','nt','イギリス英語の knick-knack にあたります。','knick-knack とほぼ同じ意味です。');
rep('veracity','exja','流出した文書が本物かどうかを','流出した文書の内容が事実かどうかを');
rep('shindig','exja','結婚 40 周年の','40 周年を祝う');
rep('squeamish','exja','私は血などにとても弱くて','私は気持ち悪くなりやすいたちで');
rep('peeved','exja','会議の場所が変わった','会議が変更になった');
fs.writeFileSync(p,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
const c=JSON.parse(fs.readFileSync(p,'utf8'));console.log(n,c.length===n0,c.length,new Set(c.map(x=>x.w)).size);
