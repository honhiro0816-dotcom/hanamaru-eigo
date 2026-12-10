const fs=require('fs');const dir='/tmp/claude-0/s/836510116947/scratchpad/eigo/raw/';
function run(file,fixes){
  const p=dir+file;const r=JSON.parse(fs.readFileSync(p,'utf8'));const n=r.length;let c=0;
  for(const [w,k,from,to] of fixes){
    const x=r.find(y=>y.w===w);
    if(!x||!x[k].includes(from)){console.log('MISS',w,k);continue;}
    x[k]=x[k].replace(from,to);c++;
  }
  fs.writeFileSync(p,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
  const v=JSON.parse(fs.readFileSync(p,'utf8'));console.log(file,v.length===n,v.length,'fixed',c);
}
run('words-c2.json',[
 ['schlep','exja','階段で 5 階まで苦労して運んだ','階段を 5 階分も苦労して運び上げた'],
 ['contrite','exja','遺族に','その家族に'],
]);
run('words-idioms.json',[
 ['waste time','nt','× lose time とは言いません。','lose time は「(遅れなどで) 時間をロスする」という別の意味になります。'],
 ['fast asleep','nt','× very asleep / × deeply asleep とは言いません。','× very asleep とは言いません。sound asleep とも言います。'],
 ['a light meal','nt','× a thin meal / × a small meal は不自然です。','× a thin meal とは言いません (a small meal は「量の少ない食事」です)。'],
 ['mixed feelings','nt','× complicated feelings / × a complex feeling は不自然です。','× a complex feeling は不自然です。'],
 ['take notes','nt','× take a memo / × write memo は不自然です。','「メモを取る」の意味では × take a memo / × write memo とは言いません。'],
 ['have breakfast','nt','× have a breakfast のように a は付けません。','× have a breakfast のように a は付けません (have a big breakfast のように形容詞が付くときは a を付けます)。'],
 ['get a haircut','nt','と言うと「自分で切った」という意味になります。','と言うと「自分で切った」という意味にも取れます。'],
]);
