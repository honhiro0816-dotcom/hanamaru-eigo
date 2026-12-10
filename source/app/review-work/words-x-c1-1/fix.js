const fs=require("fs");const p=process.argv[2];
const r=JSON.parse(fs.readFileSync(p,"utf8"));const n0=r.length;
const m=Object.fromEntries(r.map(x=>[x.w,x]));
let n=0;
function rep(w,k,from,to){const x=m[w];if(!x[k].includes(from))throw new Error(w+" "+k);x[k]=x[k].replace(from,to);n++;}
rep("analogy","exja","教授は人間の脳とコンピューターネットワークを対比して説明した。","教授は人間の脳をコンピューターネットワークになぞらえた。");
rep("censor","nt","次の censure","censure");
rep("conceivable","exja","来年のうちに","今後1年以内に");
rep("demeanor","exja","機長","パイロット");
rep("frivolous","exja","根拠のないくだらないものとして","取るに足らないものとして");
rep("inordinate","exja","法外な量の時間","あまりにも多くの時間");
fs.writeFileSync(p,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
const r2=JSON.parse(fs.readFileSync(p,"utf8"));
console.log(n,r2.length===n0,r2.length,new Set(r2.map(x=>x.w)).size);
