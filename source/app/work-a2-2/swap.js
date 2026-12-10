const fs=require('fs');
const rm=new Set("ice jump keep kid kind last laugh library light lose mean mountain outside price quiet ready ride river smile stay thirsty tonight umbrella village zoo".split(' '));
const add={1:`item|n|/ˈaɪtəm/|品物、項目|You can take only ten items into the fitting room.|試着室に持ち込めるのは10点までです。|買い物
jeans|n|/dʒiːnz/|ジーンズ|I usually wear jeans and a T-shirt on weekends.|週末はたいていジーンズとTシャツを着ています。|買い物|いつも複数形で使い、数えるときは a pair of jeans と言います。
lawyer|n|/ˈlɔɪər/|弁護士|My cousin is studying hard to become a lawyer.|いとこは弁護士になるために一生懸命勉強しています。|仕事`,
2:`machine|n|/məˈʃiːn/|機械|The coffee machine in our office is broken again.|うちのオフィスのコーヒーマシンがまた壊れています。|仕事|洗濯機は washing machine、自動販売機は vending machine と言います。
motorcycle|n|/ˈmoʊtərsaɪkl/|オートバイ、バイク|He rides his motorcycle to work when it's sunny.|彼は晴れた日にはバイクで通勤します。|旅行|英語の bike は普通「自転車」を指すので注意しましょう。`,
3:`pilot|n|/ˈpaɪlət/|パイロット、操縦士|The pilot said we would arrive twenty minutes early.|パイロットは、20分早く到着すると言いました。|仕事
project|n|/ˈprɑːdʒekt/|プロジェクト、研究課題|We're working on a science project about the weather.|私たちは天気についての理科の課題に取り組んでいます。|学校`,
4:`rainy|adj|/ˈreɪni/|雨の、雨の多い|I like to read at home on rainy days.|雨の日は家で本を読むのが好きです。|天気
refrigerator|n|/rɪˈfrɪdʒəreɪtər/|冷蔵庫|Put the milk back in the refrigerator, please.|牛乳を冷蔵庫に戻しておいてください。|家|会話では短く fridge と言うことが多いです。
scarf|n|/skɑːrf/|マフラー、スカーフ|She gave me a warm scarf for the winter.|彼女は冬用の暖かいマフラーを私にくれました。|買い物|首に巻く防寒用の「マフラー」は英語では scarf と言います。
scissors|n|/ˈsɪzərz/|はさみ|Can I use your scissors to cut this paper?|この紙を切るのに、あなたのはさみを使ってもいいですか。|学校|いつも複数形で使い、数えるときは a pair of scissors と言います。
spicy|adj|/ˈspaɪsi/|からい、香辛料のきいた|I love spicy food, but this is too hot for me.|からい食べ物は大好きですが、これは私にはからすぎます。|食べ物|「からい」は hot とも言います。`,
5:`sunglasses|n|/ˈsʌnɡlæsɪz/|サングラス|Don't forget your sunglasses. It's very bright outside.|サングラスを忘れないで。外はとてもまぶしいから。|天気
tent|n|/tent/|テント|We slept in a tent next to the lake.|私たちは湖のそばのテントで寝ました。|趣味
theater|n|/ˈθiːətər/|映画館、劇場|There's a new movie theater near my house.|私の家の近くに新しい映画館があります。|趣味|アメリカでは映画館を movie theater と言います。
tip|n|/tɪp/|チップ、役立つ助言|We left a good tip because the service was great.|サービスがとてもよかったので、チップを多めに置きました。|旅行|アメリカのレストランでは、料金の15〜20%ほどのチップを払うのが一般的です。
trouble|n|/ˈtrʌbl/|困ったこと、問題、面倒|I had trouble finding your house in the dark.|暗くて、あなたの家を見つけるのに苦労しました。|日常|have trouble 〜ing で「〜するのに苦労する」という意味になります。
ugly|adj|/ˈʌɡli/|みにくい、見た目が悪い|I think that building is really ugly.|あの建物は本当に見た目が悪いと思います。|感情|人に対して使うととても失礼になるので注意しましょう。
upstairs|adv|/ˌʌpˈsterz/|上の階に、2階で|The kids are playing upstairs in their room.|子どもたちは2階の自分の部屋で遊んでいます。|家|副詞なので go to upstairs とは言わず、go upstairs と言います。
waiter|n|/ˈweɪtər/|ウェイター、給仕係|We asked the waiter to bring us some more water.|私たちはウェイターにお水をもう少し持ってきてくれるよう頼みました。|仕事
weak|adj|/wiːk/|弱い、力がない|I still feel a little weak after my cold.|かぜが治ったあとも、まだ少し体に力が入りません。|健康|week (週) と同じ発音です。
windy|adj|/ˈwɪndi/|風の強い|It's too windy to play tennis today.|今日は風が強すぎてテニスができません。|天気
wish|v|/wɪʃ/|願う、祈る|We wish you a happy birthday and a great year.|お誕生日おめでとう。すばらしい一年になりますように。|感情
wonderful|adj|/ˈwʌndərfl/|すばらしい、すてきな|We had a wonderful time at your party last night.|昨夜のあなたのパーティーはとても楽しかったです。|感情
yet|adv|/jet/|まだ、もう|I'm not ready yet. Can you wait five more minutes?|まだ準備ができていません。あと5分待ってくれますか。|時間|否定文では「まだ」、疑問文では「もう」の意味で、普通は文の最後に置きます。`};
for(let i=1;i<=5;i++){const f=`${__dirname}/s${i}.txt`;
 const L=fs.readFileSync(f,'utf8').split('\n').filter(l=>l&&!rm.has(l.split('|')[0]));
 fs.writeFileSync(f,L.concat(add[i].split('\n')).join('\n')+'\n');}
