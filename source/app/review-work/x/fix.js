const fs=require('fs');const f='raw/grammar-x-ukus.json';
const r=JSON.parse(fs.readFileSync(f));
const e=r[2].points[4].ex[1];
if(!e.en.includes("I've booked a table for eight. B:"))throw 1;
e.en=e.en.replace("a table for eight.","a table for eight o'clock.");
fs.writeFileSync(f,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
