const fs=require('fs');const f=__dirname+'/../../raw/grammar-c1.json';
const r=JSON.parse(fs.readFileSync(f,'utf8'));const n0=r.length;
const L=id=>r.find(x=>x.id===id);
const add=(id,di,arr)=>{const d=L(id).drills[di];if(!Array.isArray(d.a))throw id+di;for(const s of arr)if(!d.a.includes(s))d.a.push(s);};
let d;
// future: mc with two grammatical fits
d=L('c1-future-nuances').drills[0]; if(d.c[1]!=='bound to')throw 1; d.c[1]='bound';
d.why='「今まさに始まるところ」という直前の未来は be about to です。bound / due / likely は後ろに to が必要です。';
d=L('c1-future-nuances').drills[1]; if(!d.q.startsWith('The flight is ___'))throw 2;
d.q='According to the schedule, the flight is ___ to arrive at 6:45 p.m.';
add('c1-future-nuances',2,['was planning to','had meant to']);
add('c1-future-nuances',9,['We were planning to move last week, but the house wasn\'t finished yet.','We were going to move last week, but the house still wasn\'t finished.','We were going to move last week, but the house wasn\'t completed yet.','We had planned to move last week, but the house wasn\'t finished yet.']);
// info structure: "That is a strange noise coming from the engine." is also acceptable
d=L('c1-information-structure').drills[0]; if(d.c[0]!=='It is'||d.c[2]!=='That is')throw 3; d.c[0]='It has'; d.c[2]='They are';
// horseshoe mistranslation
const p=L('c1-discourse-markers').points[2].ex.find(e=>e.en.includes('horseshoe')); if(!p.ja.includes('馬のひづめ'))throw 4;
p.ja='その島は馬の蹄鉄のような形をしており、それが名前の由来です。';
// accepted answers
add('c1-inversion',8,['Not only was he late, but he did not apologize either.','Not only was he late, he didn\'t even apologize.','Not only did he come late, but he also didn\'t apologize.','Not only did he arrive late, but he didn\'t apologize either.']);
add('c1-conditionals-without-if',9,['Were I you, I\'d accept the offer.','Were I in your position, I\'d take the offer.','Were I in your shoes, I would take the offer.','Were I in your place, I would accept the offer.']);
add('c1-subjunctive-present',8,['I suggested he talk to an expert.','I suggested that he see an expert.','I suggested that he consult with an expert.','I suggested he should consult an expert.']);
add('c1-subjunctive-present',9,['It is important that all of the data be backed up every day.','It is important that you back up all data every day.','It is important that we back up all data every day.','It is important that you back up all your data every day.']);
add('c1-ellipsis-substitution',8,['She did not agree with the proposal, and I did not either.','She didn\'t agree with the suggestion, and neither did I.','She didn\'t agree with the proposal, and I didn\'t, either.']);
add('c1-ellipsis-substitution',9,['I wanted to help but wasn\'t able to.','I wanted to help, but I was unable to.','I wanted to help, but I was not able to.']);
add('c1-hedging',9,['This drug could cause side effects in some patients.','This medicine might cause side effects in some patients.','This medication might cause side effects in some patients.','This medicine can cause side effects in some patients.']);
add('c1-nominalization',8,['Rapid population growth resulted in a housing shortage.','Rapid population growth brought about a housing shortage.','The rapid growth of the population led to a housing shortage.']);
add('c1-modals-advanced',8,['He could\'ve told us earlier.','He could\'ve let us know sooner.','He could have notified us sooner.']);
add('c1-discourse-markers',8,['Furthermore, this method is cheap.','In addition, this method is cheap.','Furthermore, this method is low-cost.','Additionally, this method is inexpensive.','Moreover, this method costs less.']);
add('c1-discourse-markers',9,['I mean, he is not a bad guy.','I mean, he\'s not a bad man.']);
if(r.length!==n0)throw 5;
for(const x of r)for(const q of x.drills)if(q.t==='mc'&&!(Number.isInteger(q.a)&&q.a>=0&&q.a<q.c.length&&new Set(q.c).size===4))throw x.id;
fs.writeFileSync(f,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
const v=JSON.parse(fs.readFileSync(f,'utf8'));console.log('ok',v.length,v.map(x=>x.drills.length).join(','));
