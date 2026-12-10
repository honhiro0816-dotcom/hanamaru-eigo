const fs=require("fs"),P="../../raw/grammar-b2.json";
const r=JSON.parse(fs.readFileSync(P,"utf8"));const before=JSON.parse(fs.readFileSync("orig.json","utf8"));
let n=0;
function add(l,d,t,arr){const x=r[l].drills[d];if(x.t!==t)throw new Error(`type ${l} ${d}`);let c=0;for(const s of arr)if(!x.a.includes(s)){x.a.push(s);c++}if(c)n++}
add(6,2,"fill",["has come"]);
add(10,6,"fill",["hence","accordingly","as a consequence"]);
add(0,8,"tr",["If I had woken up earlier, I could have caught the bus.","If I'd woken up earlier, I would have caught the bus.","If I'd gotten up earlier, I could have caught the bus.","If I'd got up earlier, I would have caught the bus.","I could have caught the bus if I had gotten up earlier.","If I had gotten up earlier, I would have made the bus."]);
add(0,9,"tr",["If I had listened to his advice back then, I wouldn't be in trouble now.","If I'd taken his advice then, I wouldn't be in trouble now.","I wouldn't be in trouble now if I had listened to his advice then."]);
add(1,8,"tr",["I wish I'd told her the truth back then.","If only I'd told her the truth then.","I should have told her the truth back then.","I wish I had told her the truth.","I should have told her the truth."]);
add(1,9,"tr",["I'd rather you not smoke here."]);
add(2,9,"tr",["He was late again, which irritated everybody.","He was late again, and it annoyed everyone.","He was late again, which made everyone irritated."]);
add(3,8,"tr",["The man over there playing the guitar is my teacher.","The man over there playing guitar is my teacher."]);
add(3,9,"tr",["While I was waiting at the station, I bumped into an old friend.","When I was waiting at the station, I ran into an old friend.","I ran into an old friend when I was waiting at the station."]);
add(4,8,"tr",["My boss made me rewrite that report.","My boss had me write the report again."]);
add(4,9,"tr",["I saw him enter that building.","I saw him entering that building.","I saw him go into that building."]);
add(5,8,"tr",["I should have taken my umbrella.","I should have brought an umbrella with me.","I ought to have brought my umbrella."]);
add(5,9,"tr",["Maybe she didn't see my text.","She might have not seen my message."]);
add(6,8,"tr",["You can play video games after you've finished your homework.","You can play video games once you finish your homework.","Once you finish your homework, you can play video games.","After you finish your homework, you can play video games.","When you've finished your homework, you can play video games.","You can play games after you finish your homework.","When you finish your homework, you can play games.","You may play video games when you finish your homework.","You can play video games when you're done with your homework."]);
add(6,9,"tr",["I'll have graduated from university by this time next year.","This time next year, I will have graduated from university."]);
add(7,9,"tr",["Ken was the one that broke the window.","Ken is the one that broke the window."]);
add(8,8,"tr",["I am interested in Japan's history.","I have an interest in the history of Japan."]);
add(8,9,"tr",["My father is now in the hospital.","My father is in the hospital at the moment.","My dad is in hospital now."]);
add(9,9,"tr",["I find it difficult to get up early in the morning.","I find it tough to wake up early."]);
add(10,8,"tr",["We went on a walk although it was raining.","We went out for a walk although it was raining."]);
add(10,9,"tr",["Despite his efforts, he didn't pass the exam.","Despite trying hard, he failed the exam.","He failed the exam despite working hard.","He failed the test despite his efforts.","Despite his hard work, he failed the test.","Despite his best efforts, he failed the exam."]);
add(11,8,"tr",["Both the answers are right.","Either answer is correct."]);
add(11,9,"tr",["None of my friends came to that party."]);
fs.writeFileSync(P,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
const v=JSON.parse(fs.readFileSync(P,"utf8"));
console.log("drills changed",n,"count",v.length,before.length,
 "ids same",v.every((x,i)=>x.id===before[i].id&&JSON.stringify(Object.keys(x))===JSON.stringify(Object.keys(before[i]))&&x.drills.length===10),
 "mc ok",v.every(x=>x.drills.every(d=>d.t!=="mc"||(d.c.length===4&&d.a>=0&&d.a<4))),
 "nonanswer fields same",JSON.stringify(v.map(x=>({...x,drills:x.drills.map(d=>({...d,a:d.t==="mc"?d.a:0}))})))===JSON.stringify(before.map(x=>({...x,drills:x.drills.map(d=>({...d,a:d.t==="mc"?d.a:0}))}))));
