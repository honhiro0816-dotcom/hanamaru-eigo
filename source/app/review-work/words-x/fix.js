const fs=require('fs');
const fixes={
'raw/words-x-a2.json':{
 copy:{exja:"会議の前にこれらのページをコピーしてもらえますか?"},
 pronounce:{nt:"名詞は pronunciation で、nou の o が消えて nun になります (発音も「ナン」)。"},
 plug:{exja:"ノートパソコンの電源はどこにつなげますか?"},
 skip:{exja:"遅れていたので、朝食を抜きました。"},
 yourself:{exja:"そのナイフには気をつけて。手を切らないでね。"},
 billion:{exja:"世界には約 80 億人がいます。"},
},
'raw/words-x-b1.json':{
 receptionist:{exja:"受付の人は、先生の準備ができるまで待つように私に頼んだ。"},
 misunderstand:{exja:"私の言ったことを誤解していると思います。出ていくとは言っていません。"},
 advanced:{exja:"このクラスは私にはレベルが高すぎるので、下のレベルに移る。"},
}};
const all={};
for(const f in fixes){
 const before=fs.readFileSync(f,'utf8');const r=JSON.parse(before);const n=r.length;
 for(const w in fixes[f]){const x=r.find(o=>o.w===w);if(!x)throw w;for(const k in fixes[f][w]){if(!(k in x))throw k;x[k]=fixes[f][w][k];}}
 fs.writeFileSync(f,'[\n'+r.map(o=>JSON.stringify(o)).join(',\n')+'\n]\n');
 const r2=JSON.parse(fs.readFileSync(f,'utf8'));
 const ws=r2.map(o=>o.w);
 console.log(f,n,r2.length,'dups',ws.length-new Set(ws).size);
 all[f]=new Set(ws);
}
const [a,b]=Object.values(all);console.log('cross-file dup',[...a].filter(w=>b.has(w)).length);
