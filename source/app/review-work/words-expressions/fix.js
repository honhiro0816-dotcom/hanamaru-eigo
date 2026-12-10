const fs=require("fs");const f=process.argv[2];
const r=JSON.parse(fs.readFileSync(f));const n=r.length;
for(const w of ["What brings you here?","Would it be possible to ...?"]){const x=r.find(x=>x.w===w);if(!x||x.lv!=="C1")throw w;x.lv="B2";}
fs.writeFileSync(f,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
console.log(JSON.parse(fs.readFileSync(f)).length===n,n);
