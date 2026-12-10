const fs=require('fs');const R=f=>JSON.parse(fs.readFileSync('raw/'+f,'utf8'));
const LV=['A1','A2','B1','B2','C1','C2'];
const W=(f,a)=>fs.writeFileSync('data/'+f,'[\n'+a.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
const X=p=>fs.readdirSync('raw').filter(f=>f.startsWith(p)&&f.endsWith('.json')).sort().map(f=>f.replace(/\.json$/,''));
const freq={};for(const l of LV){try{Object.entries(R('freq-'+l+'.json')).forEach(([k,v])=>freq[k.toLowerCase()]=v)}catch(e){console.log('no freq',l)}}
let nof=0;const files=['words-a1-1','words-a1-2','words-a2-1','words-a2-2','words-b1-1','words-b1-2','words-b2-1','words-b2-2','words-c1-1','words-c1-2','words-c2','words-phrasal','words-idioms','words-expressions'].concat(X('words-x-'));
const seen=new Map(),by={};LV.forEach(l=>by[l]=[]);let dup=0,bad=0;
for(const f of files)for(const w of R(f+'.json')){
  if(!w.w||!w.ja||!w.ex||!w.exja||!LV.includes(w.lv)||!w.pos){bad++;console.log('bad',f,w.w);continue}
  const k=w.w.toLowerCase();if(seen.has(k)){dup++;continue}seen.set(k,1);
  const o={w:w.w,pos:w.pos};if(w.ipa)o.ipa=w.ipa;o.ja=w.ja;o.ex=w.ex;o.exja=w.exja;o.lv=w.lv;let f=+w.f||freq[k];if(!(f>=1&&f<=5)){f=3;nof++}o.f=f;if(w.tp)o.tp=w.tp;if(w.nt)o.nt=w.nt;by[w.lv].push(o)}
const idx={words:{},grammar:[],listening:[],reading:[],pron:[]};
for(const l of LV){W('words-'+l+'.json',by[l]);idx.words[l]=by[l].length}
console.log('words',idx.words,'dup',dup,'bad',bad,'nofreq',nof);
const chkQ=(id,qs)=>qs.forEach((q,i)=>{if(!(q.c&&q.c.length>=2&&q.a>=0&&q.a<q.c.length))console.log('BAD Q',id,i)});
for(const l of LV){const g=R('grammar-'+l.toLowerCase()+'.json').concat(X('grammar-x-').flatMap(f=>R(f+'.json')).filter(x=>x.lv===l));for(const x of g){x.lv=l;idx.grammar.push({id:x.id,lv:l,title:x.title,goal:x.goal});
  if(!/^[a-z0-9-]+$/.test(x.id))console.log('BAD ID',x.id);
  x.drills.forEach((d,i)=>{if(d.t==='mc')chkQ(x.id,[d]);else if(d.t==='fill'||d.t==='tr'){if(!Array.isArray(d.a)||!d.a.length)console.log('BAD',x.id,i)}else if(d.t==='order'){if(!d.en||!d.ja)console.log('BAD',x.id,i)}else console.log('BAD TYPE',x.id,i,d.t)})}
  W('grammar-'+l+'.json',g)}
let L=[];for(const f of['listening-a','listening-b','listening-c'].concat(X('listening-x-'))){L=L.concat(R(f+'.json'))}
L.sort((a,b)=>LV.indexOf(a.lv)-LV.indexOf(b.lv));for(const x of L){if(!/^[a-z0-9-]+$/.test(x.id))console.log('BAD ID',x.id);chkQ(x.id,x.qs);idx.listening.push({id:x.id,lv:x.lv,title:x.title,titleEn:x.titleEn,n:x.lines.length,mono:x.lines.every(l=>l.sp===x.lines[0].sp)})}
W('listening.json',L);
let Rd=[];for(const f of['reading-a','reading-b','reading-c'].concat(X('reading-x-'))){Rd=Rd.concat(R(f+'.json'))}
Rd.sort((a,b)=>LV.indexOf(a.lv)-LV.indexOf(b.lv));for(const x of Rd){if(!/^[a-z0-9-]+$/.test(x.id))console.log('BAD ID',x.id);chkQ(x.id,x.qs);idx.reading.push({id:x.id,lv:x.lv,title:x.title,titleJa:x.titleJa,genre:x.genre,wc:Math.round(x.paras.reduce((a,p)=>a+p.en.split(/\s+/).length,0)/10)*10})}
W('reading.json',Rd);
const Pn=R('pronunciation.json');for(const x of Pn){if(!/^[a-z0-9-]+$/.test(x.id))console.log('BAD ID',x.id);idx.pron.push({id:x.id,title:x.title,goal:x.goal,pairs:(x.pairs||[]).length})}
W('pronunciation.json',Pn);
let Wr=[];try{Wr=R('writing.json')}catch(e){console.log('no writing')}
Wr.sort((a,b)=>LV.indexOf(a.lv)-LV.indexOf(b.lv));idx.writing=[];for(const x of Wr){if(!/^[a-z0-9-]+$/.test(x.id)||!x.task||!x.model||!x.modelJa||!LV.includes(x.lv))console.log('BAD W',x.id);idx.writing.push({id:x.id,lv:x.lv,title:x.title})}
W('writing.json',Wr);
const ids=new Set();for(const k of['grammar','listening','reading','pron','writing'])for(const x of idx[k]){if(ids.has(x.id))console.log('DUP ID',x.id);ids.add(x.id)}
fs.writeFileSync('data/index.json',JSON.stringify(idx));
console.log('grammar',idx.grammar.length,'listening',idx.listening.length,'reading',idx.reading.length,'pron',idx.pron.length,'writing',idx.writing.length);
