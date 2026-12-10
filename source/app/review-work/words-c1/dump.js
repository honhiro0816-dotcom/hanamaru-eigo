const [f,a,b]=process.argv.slice(2);const r=require("../../raw/"+f);
r.slice(+a,+b).forEach((x,i)=>console.log((+a+i)+"|"+x.w+"|"+x.pos+"|"+x.ipa+"|"+x.ja+"|"+x.ex+"|"+x.exja+"|"+(x.nt||"")))
