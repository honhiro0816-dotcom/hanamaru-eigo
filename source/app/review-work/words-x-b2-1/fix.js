const fs=require("fs");const p=process.argv[2];
const r=JSON.parse(fs.readFileSync(p,"utf8"));const n0=r.length;
const F={
 addiction:{exja:"彼は去年、ようやくギャンブル依存症の治療を受けた。"},
 commercial:{exja:"その映画は批評家には称賛されたが、商業的には成功しなかった。"},
 democratic:{exja:"その国は、30年以上ぶりとなる民主的な選挙を行った。"},
 drain:{ja:"排水する、消耗させる"},
 implementation:{exja:"新しい税制の実施は、次の4月まで延期された。"},
 invade:{ja:"侵略する、押し寄せる、侵害する"},
};
let c=0;for(const x of r){const f=F[x.w];if(f){for(const k in f){if(!(k in x))throw k;x[k]=f[k];c++}}}
fs.writeFileSync(p,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
const v=JSON.parse(fs.readFileSync(p,"utf8"));
console.log(c,v.length===n0,v.length,new Set(v.map(x=>x.w)).size);
