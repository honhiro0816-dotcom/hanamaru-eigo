const fs=require('fs');
const F={1:'completely recently except plenty himself herself totally easily grab',2:'besides themselves someday',4:'scan upload kiss plain raw clever flat unfair loudly onto luckily',5:'chew iron sweep sneeze chop melt nod shave whisper absent bitter careless apart billion bench envelope escalator lid nephew niece tape garlic'};
const fm={};for(const k in F)F[k].split(' ').forEach(w=>fm[w]=k);
const E={
 nowhere:{8:'それ自体に否定の意味があるので、ふつう not と一緒には使いません。'},
 weekly:{4:'Our weekly meeting starts at ten on Mondays.',5:'週 1 回の会議は月曜の 10 時に始まります。'},
 cheers:{4:'Cheers! Happy birthday, Tom!',5:'乾杯! トム、誕生日おめでとう!'},
 stove:{8:'アメリカ英語では料理用のこんろのこと。部屋を暖める電気やガスの「ストーブ」はふつう heater と言います。'},
 microwave:{8:'「レンジ」だけでは電子レンジの意味になりません。動詞で「レンジで温める」の意味にもなります。'},
 whatever:{4:"You can order whatever you want. I'm paying.",5:'欲しいものを何でも注文していいですよ。私が払います。'},
 toilet:{5:'ホテルの部屋のトイレが使えません。'},
 kettle:{5:'やかんでお湯を沸かして、お茶をいれますね。'},
 yourself:{5:'そのナイフには気をつけて。けがをしないでね。'},
 drop:{8:'持っている物をうっかり落とすのが drop、物や人がひとりでに落ちるのは fall です。'}};
const seen=new Set;
for(let i=1;i<=5;i++){const p=__dirname+'/p'+i+'.txt';const out=fs.readFileSync(p,'utf8').split('\n').filter(Boolean).map(l=>{const a=l.split('|');const w=a[0];if(fm[w]){a[6]=fm[w];seen.add(w)}if(E[w]){for(const k in E[w])a[k]=E[w][k];seen.add(w)}return a.join('|')});fs.writeFileSync(p,out.join('\n')+'\n');}
for(const w of [...Object.keys(fm),...Object.keys(E)])if(!seen.has(w))console.log('unapplied',w);
