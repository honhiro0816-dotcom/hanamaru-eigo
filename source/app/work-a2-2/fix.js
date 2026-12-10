const fs=require('fs');
const F=[
["Does the price include breakfast?|その料金に朝食は含まれていますか。","Does the price of the room include breakfast?|部屋の料金に朝食は含まれていますか。"],
["Do you play any musical instruments?|何か楽器を弾きますか。","Do you play any musical instruments, like the piano or guitar?|ピアノやギターなど、何か楽器を弾きますか。"],
["I'm really interested in Japanese history.|私は日本の歴史にとても興味があります。","I'm really interested in Japanese history and old temples.|私は日本の歴史や古いお寺にとても興味があります。"],
["The movie lasts about two hours.|その映画は2時間くらいあります。","The movie lasts about two hours, so let's eat first.|その映画は2時間くらいあるので、先に食事をしましょう。"],
["Good luck on your test tomorrow!|明日のテスト、がんばってね。","Good luck on your test tomorrow! I know you'll do well.|明日のテスト、がんばってね。きっとうまくいくよ。"],
["Did we get any mail today?|今日、何か郵便は届きましたか。","Did we get any mail today? I'm waiting for a letter.|今日、何か郵便は届きましたか。手紙を待っているんです。"],
["My sister got married last year.|姉は去年結婚しました。","My sister got married last year and moved to Chicago.|姉は去年結婚して、シカゴに引っ越しました。"],
["What does this word mean?|この単語はどういう意味ですか。","Excuse me, what does this word mean in English?|すみません、この単語は英語でどういう意味ですか。"],
["Could we see the menu, please?|メニューを見せていただけますか。","Could we see the dessert menu, please? We'd like something sweet.|デザートのメニューを見せていただけますか。何か甘いものが食べたいので。"],
["I didn't get home until midnight.|夜の12時まで家に帰れませんでした。","I worked late and didn't get home until midnight.|遅くまで働いて、夜の12時まで家に帰れませんでした。"],
["The museum is closed on Mondays.|その博物館は月曜日が休みです。","The museum is closed on Mondays, so let's go on Tuesday.|その博物館は月曜日が休みなので、火曜日に行きましょう。"],
["Our new neighbors are very friendly.|新しいお隣さんはとても感じのいい人たちです。","Our new neighbors are very friendly and always say hello.|新しいお隣さんはとても感じがよく、いつもあいさつしてくれます。"],
["I usually buy my clothes online.|私は服をたいていネットで買います。","I usually buy my clothes online because it's cheaper.|安いので、私は服をたいていネットで買います。"],
["I water my plants every morning.|私は毎朝、植物に水をやります。","I water the plants in my living room every morning.|私は毎朝、リビングの植物に水をやります。"],
["What's the price of this jacket?|このジャケットの値段はいくらですか。","Excuse me, what's the price of this blue jacket?|すみません、この青いジャケットの値段はいくらですか。"],
["I'll probably stay home this weekend.|今週末はたぶん家にいると思います。","I'm tired, so I'll probably stay home this weekend.|疲れているので、今週末はたぶん家にいると思います。"],
["What's your favorite TV program?|好きなテレビ番組は何ですか。","My favorite TV program starts at eight o'clock tonight.|私の好きなテレビ番組は今夜8時に始まります。"],
["Excuse me, is this seat taken?|すみません、この席は空いていますか。","Excuse me, is this seat taken? Can I sit here?|すみません、この席は空いていますか。ここに座ってもいいですか。"],
["This restaurant serves breakfast until eleven.|このレストランは11時まで朝食を出しています。","This restaurant serves breakfast until eleven on weekends.|このレストランは週末、11時まで朝食を出しています。"],
["Can you throw me that ball?|そのボールをこっちに投げてくれますか。","Can you throw me that ball? It's right behind you.|そのボールをこっちに投げてくれますか。あなたのすぐ後ろにあります。"],
["How much does your suitcase weigh?|あなたのスーツケースの重さはどのくらいですか。","How much does your suitcase weigh? It looks really heavy.|あなたのスーツケースの重さはどのくらいですか。とても重そうですね。"],
];
let n=0;
for(let i=1;i<=5;i++){let s=fs.readFileSync(`${__dirname}/s${i}.txt`,'utf8');
 for(const [a,b] of F){ if(s.includes('|'+a+'|')){s=s.replace('|'+a+'|','|'+b+'|');n++;} }
 fs.writeFileSync(`${__dirname}/s${i}.txt`,s);}
console.log('fixed',n,'of',F.length);
