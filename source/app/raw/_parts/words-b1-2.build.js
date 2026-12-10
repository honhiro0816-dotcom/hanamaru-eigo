const fs=require('fs');const d=__dirname;let all=[];
for(let i=1;i<=5;i++)all=all.concat(JSON.parse(fs.readFileSync(`${d}/words-b1-2.part${i}.json`,'utf8')));
const fix={
 independent:{nt:"be independent of / from ～ (～から独立している) の形で使います。反対語は dependent。"},
 product:{ex:"The company is going to introduce three new products early next year."},
 purpose:{ex:"The purpose of this meeting is to decide on a plan for next year.",exja:"この会議の目的は、来年の計画を決めることです。"},
 recover:{ex:"It took her about six weeks to recover from the operation."}
};
for(const r of all)if(fix[r.w])Object.assign(r,fix[r.w]);
const keys=['w','pos','ipa','ja','ex','exja','lv','tp','nt'];
all=all.map(r=>{const o={};for(const k of keys)if(k in r)o[k]=r[k];for(const k in r)if(!keys.includes(k))throw new Error('extra key '+k+' '+r.w);return o;});
fs.writeFileSync(`${d}/../words-b1-2.json`,'[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
// validate
const a=JSON.parse(fs.readFileSync(`${d}/../words-b1-2.json`,'utf8'));
const pos=['n','v','adj','adv','prep','conj','pron','det','num','int','phr','idiom','exp','col'];
const seen=new Set();let err=0;
for(const r of a){
 for(const k of ['w','pos','ipa','ja','ex','exja','lv','tp'])if(!r[k]){console.log('missing',k,r.w);err++;}
 if(seen.has(r.w)){console.log('dup',r.w);err++;}seen.add(r.w);
 if(!pos.includes(r.pos)){console.log('pos',r.w);err++;}
 if(r.lv!=='B1'){console.log('lv',r.w);err++;}
 if(!/^\/.+\/$/.test(r.ipa)){console.log('ipa',r.w);err++;}
 if(!/^[i-z]/.test(r.w)){console.log('range',r.w);err++;}
 const n=r.ex.split(/\s+/).length;if(n<8||n>16){console.log('len',n,r.w);}
 const stem=r.w.slice(0,Math.max(3,r.w.length-2)).toLowerCase();
 if(!r.ex.toLowerCase().includes(stem)){console.log('ex lacks word?',r.w);}
}
const tp={},ps={};a.forEach(r=>{tp[r.tp]=(tp[r.tp]||0)+1;ps[r.pos]=(ps[r.pos]||0)+1;});
console.log('count',a.length,'errors',err,'nt',a.filter(r=>r.nt).length);console.log(ps,tp);
