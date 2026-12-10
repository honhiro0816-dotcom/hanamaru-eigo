'use strict';
/* 話す・書く: 瞬間英作文、AI 英会話、英作文添削、AI 先生に質問 */

const SCENES = [
  { id: 'free', t: 'フリートーク', d: '今日あったこと、趣味、なんでも', p: 'Casual small talk between friends. Ask about their day, hobbies, plans.' },
  { id: 'intro', t: '自己紹介', d: '初対面の人と知り合う', p: 'You meet the learner for the first time at a language exchange event. Get to know each other.' },
  { id: 'cafe', t: 'カフェで注文', d: '店員とのやりとり', p: 'You are a barista at a coffee shop in Seattle. The learner is a customer ordering.' },
  { id: 'travel', t: '旅行先で', d: 'ホテル、道案内、観光', p: 'You are a hotel front desk clerk in New York. The learner is a guest checking in and asking for local tips.' },
  { id: 'restaurant', t: 'レストラン', d: '予約、注文、会計', p: 'You are a server at a restaurant. The learner is a customer. Take their order, handle requests.' },
  { id: 'work', t: '職場の会話', d: '同僚との相談、依頼', p: 'You are a friendly coworker at an international company. Discuss a project deadline and ask for their opinion.' },
  { id: 'interview', t: '就職面接', d: '面接官の質問に答える', p: 'You are a hiring manager interviewing the learner for a job. Ask typical interview questions one at a time.' },
  { id: 'debate', t: '意見を交わす', d: '賛成・反対を述べる', p: 'Have a friendly debate. Pick an everyday topic (remote work, social media, city vs countryside), ask their opinion, and politely push back with a different view.' }
];
const WRITE_TOPICS = {
  A1: ['自己紹介を書きましょう (名前、住んでいる所、好きなもの)', '昨日したことを 3 文で書きましょう', '家族か友達を 1 人紹介しましょう'],
  A2: ['先週末にしたことを書きましょう', '好きな食べ物と、その理由を書きましょう', '友達を週末の予定に誘うメッセージを書きましょう'],
  B1: ['最近見た映画か読んだ本の感想を書きましょう', '自分の町のよい所と困った所を説明しましょう', '体調不良で会議を欠席することを上司に伝えるメールを書きましょう'],
  B2: ['リモートワークに賛成か反対か、理由を 2 つ挙げて意見を書きましょう', '10 年前と比べて生活がどう変わったかを書きましょう', '注文と違う商品が届いたことを伝え、対応を求めるメールを書きましょう'],
  C1: ['AI は教育をどう変えるべきか、あなたの考えを論じましょう', '「失敗から学ぶ」という考えについて、自分の経験を交えて書きましょう', '自社の新しい提案を取引先に勧める、説得力のあるメールを書きましょう'],
  C2: ['「便利さ」が私たちから奪ったものについて、皮肉を交えたコラムを書きましょう', '言葉が思考を形づくるという考えについて、批判的に論じましょう', '記憶に残っている風景を、読者がその場にいるかのように描写しましょう']
};

Views.speak = function (root, sub) {
  if (sub === 'instant') return instant(root);
  if (sub === 'chat') return chatPick(root);
  if (sub === 'write') return writing(root);
  const tile = (ic, title, desc, route, cls, k) => h('button', { class: 'card tile ' + (cls || ''), onclick: route }, icTile(ic, k || 'speak', true), h('b', null, title), h('span', { class: 'small muted' }, desc));
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead('話す・書く', '知っている英語を、自分の口と手からすぐ出せるようにする練習です。'),
    h('div', { class: 'grid2' },
      tile('pencil', '瞬間英作文', '日本語を見て、すぐ英語にする。10 問ずつ', () => App.go('speak-instant'), '', 'grammar'),
      tile('chat', '役になって話す', '会話の片方の役になり、相手の声に続けて話す', () => App.go('speak-role'), '', 'speak'),
      tile('book', '英作文', 'お題に沿って書き、模範解答と見比べる。60 題', () => App.go('speak-essay'), '', 'read'),
      tile('chat', 'AI 英会話', '場面を選んで会話する。間違いはその場で直してもらえる', () => App.go('speak-chat'), 'ai-only', 'speak'),
      tile('pencil', '英作文の添削', '書いた英文を直してもらい、より自然な言い方を知る', () => App.go('speak-write'), 'ai-only', 'read'),
      tile('bulb', 'AI 先生に質問', '文法、単語の違い、勉強法。日本語で何でも聞ける', () => askTeacher(), 'ai-only', 'listen')),
    h('div', { class: 'card flat small muted no-ai' }, 'AI 英会話・添削・AI 先生は、Claude にサインインしてこのページを開くと使えます。ほかの練習はいつでも使えます。')));
};
function askTeacher() {
  const ta = h('textarea', { class: 'field jp', id: 'teacher-q', rows: '3', placeholder: '例: have to と must はどう違いますか?', 'aria-label': '質問' });
  const go = h('button', { class: 'btn primary', onclick: () => { const q = ta.value.trim(); if (q) AI.explain('学習者のレベル: ' + P().level, q); } }, '質問する');
  Sheet.open(h('h2', { class: 'h-sec' }, 'AI 先生に質問'), ta, h('div', { class: 'row' }, go));
  setTimeout(() => ta.focus(), 50);
}

/* ---------- 瞬間英作文 ---------- */
async function instant(root) {
  loading(root);
  let pool; try { pool = (await Data.words(P().level)).filter(w => w.ex.split(/\s+/).length <= 14 && !/\n/.test(w.ex)); } catch (e) { return loadFail(root); }
  // 学習済みの単語の例文を優先する (知っている語で文を作る練習になる)
  const known = pool.filter(w => SRS.card(w)); const src = shuffle(known.length >= 10 ? known : pool).slice(0, 10);
  let i = 0, good = 0;
  const stage = h('div', { class: 'stack' }), bar = h('i');
  root.replaceChildren(h('div', { class: 'session' }, h('div', { class: 's-top' }, h('button', { class: 'icon-btn s', 'aria-label': 'やめる', onclick: () => { App.keys = null; App.go('speak'); } }, icon('x')), h('div', { class: 'bar red' }, bar), h('span', { class: 'small muted num' })), stage));
  const counter = root.querySelector('.s-top .num');
  function show() {
    if (i >= src.length) {
      App.keys = null; P().today.sp++; Store.addXp(15); Store.saveP();
      stage.replaceChildren(doneBox('10 問おわり', [h('p', null, '言えた文 ', h('b', { class: 'num' }, good), ' / ' + src.length), h('p', { class: 'small muted' }, '+15 XP。言えなかった文は、声に出して 3 回読んでおきましょう。')], [h('button', { class: 'btn', onclick: () => instant(root) }, 'もう 10 問'), h('button', { class: 'btn primary', onclick: () => App.go('home') }, 'ホームへ')]));
      bar.style.width = '100%'; return;
    }
    const w = src[i]; bar.style.width = i * 10 + '%'; counter.textContent = (i + 1) + ' / ' + src.length;
    const ta = h('textarea', { class: 'field', id: 'instant-in', rows: '2', spellcheck: 'false', autocapitalize: 'off', placeholder: '英語で入力 (声に出すだけでも OK)', 'aria-label': '英語で入力' });
    const reveal = h('button', { class: 'btn primary grow' }, '答えを見る'); const out = h('div');
    const mic = micBtn(t => { ta.value = t; }, t => { ta.value = t; });
    reveal.onclick = () => {
      reveal.remove(); mic.remove(); ta.disabled = true;
      const d = ta.value.trim() ? diffView(w.ex, ta.value) : null;
      const yes = h('button', { class: 'btn grow' }, '言えた'), no = h('button', { class: 'btn grow' }, '言えなかった');
      const nx = ok => {
        if (ok) good++;
        else { const c = SRS.card(w); Store.srs[w.lv][w.w] = [today(), 0, c ? c[2] : 2.5, 0, c ? c[4] : 0, Date.now()]; Store.save('srs-' + w.lv); } // 言えなかった文の単語は、今日の復習に回す
        i++; show();
      };
      yes.onclick = () => nx(true); no.onclick = () => nx(false);
      out.replaceChildren(h('div', { class: 'stack' }, h('div', { class: 'card flat stack-s' }, h('div', { class: 'eyebrow' }, '模範解答'), h('div', { class: 'row', style: { flexWrap: 'nowrap', alignItems: 'flex-start' } }, d ? h('div', { class: 'grow' }, d.el) : h('div', { class: 'en grow', style: { fontSize: '1.14rem' } }, w.ex), spk(w.ex, { small: true })),
        h('div', { class: 'small muted' }, '使う語: ', h('span', { class: 'en' }, w.w), ' (' + w.ja + ')'), d ? h('div', { class: 'small muted' }, '赤い語があなたの文になかった所です。別の言い方でも、意味が合っていれば「言えた」で構いません。') : null, h('div', { class: 'small muted' }, '「言えなかった」を選ぶと、この語が今日の単語の復習に入ります。')),
        h('div', { class: 'row' }, no, yes),
        h('button', { class: 'btn ghost small ai-only', onclick: () => AI.explain('日本語: ' + w.exja + '\n模範解答: ' + w.ex + '\n学習者の答え: ' + (ta.value || '(無回答)'), '学習者の答えは正しく自然ですか? 違いがあれば、なぜ模範解答のように言うのかを教えてください。') }, icon('bulb'), 'AI 先生に見てもらう')));
      if (Store.p.autoplay) Sound.say(w.ex);
      App.keys = e => { if (e.key === 'Enter' && !Sheet.isOpen) { e.preventDefault(); yes.click(); } };
    };
    stage.replaceChildren(h('div', { class: 'eyebrow' }, '3 秒で英語に'), h('div', { class: 'card q-prompt', style: { fontSize: '1.25rem' } }, w.exja), ta, h('div', { class: 'row' }, mic, reveal), out);
    App.keys = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); reveal.click(); } };
    setTimeout(() => ta.focus(), 50); document.getElementById('main').scrollTop = 0;
  }
  show();
}

/* ---------- AI 英会話 ---------- */
function chatPick(root) {
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead('AI 英会話', '場面を選ぶと、AI が相手役になって話しかけます。あなたの英文は毎回やさしく直してもらえます。', 'speak'),
    h('div', { class: 'list ai-only' }, SCENES.map(s => h('button', { class: 'item', style: { gridTemplateColumns: 'minmax(0,1fr) auto' }, onclick: () => chat(root, s) }, h('span', null, h('div', { class: 'item-t' }, s.t), h('div', { class: 'item-d' }, s.d)), icon('right')))),
    h('div', { class: 'card flat small muted no-ai' }, 'AI 英会話は、Claude にサインインしてこのページを開くと使えます。')));
}
const LEVEL_STYLE = { A1: 'Use only very simple words and short sentences (5-8 words). Present tense mostly. Speak slowly and kindly.', A2: 'Use simple everyday words and short sentences. Avoid idioms.', B1: 'Use clear everyday English at a natural pace. A few common phrasal verbs are fine.', B2: 'Speak naturally as you would to a fluent non-native colleague. Idioms are fine.', C1: 'Speak completely naturally, as to a native speaker, with idioms and nuance.', C2: 'Speak completely naturally with wit, idiom, cultural references and subtle nuance.' };
function parseTurn(text) {
  text = String(text || '').replace(/^[ \t]*(?:(?:[-*#>]+|\d+[.)])[ \t]*)*\**(REPLY|JA|FIX|NOTE)\**[ \t]*[:：]\**/gim, (_, k) => k.toUpperCase() + ':'); // Markdown の飾りが付いても読めるようにする
  const has = k => new RegExp('(?:^|\\n)' + k + ':').test(text);
  const get = k => { const m = text.match(new RegExp('(?:^|\\n)' + k + ':\\s*([\\s\\S]*?)(?=\\n(?:REPLY|JA|FIX|NOTE):|$)')); return m ? m[1].trim() : ''; };
  const reply = get('REPLY') || text.replace(/(?:^|\n)(JA|FIX|NOTE):[\s\S]*/, '').trim();
  let fix = get('FIX').replace(/^["“]|["”]$/g, '').trim();
  if (!fix || /^[("']*\s*(ok|okay|none|n\/a|なし|-|correct|perfect|no corrections?( needed)?)\s*[.!。)]*\s*(\(.*\))?\s*$/i.test(fix) || /^\W*(ok|okay)\s*[-—–:(]/i.test(fix) || /[—–-]\s*ok\W*$/i.test(fix)) fix = '';
  return { reply, ja: get('JA'), fix, note: get('NOTE'), checked: has('FIX') };
}
function chat(root, scene) {
  const lv = P().level;
  const sys = 'You are a friendly American English conversation partner for a Japanese learner whose level is CEFR ' + lv + '. ' + LEVEL_STYLE[lv] + '\nScene: ' + scene.p + '\nRules: Stay in character. Keep each reply to 1-3 sentences and usually end with a question so the conversation continues. Never lecture. If the learner writes in Japanese, help them say it in English.\nAfter your reply, check the learner\'s LAST message for grammar, word choice and naturalness.\nOutput EXACTLY this format and nothing else:\nREPLY: <your in-character reply in English>\nJA: <natural Japanese translation of your reply>\nFIX: <the learner\'s last message rewritten in correct, natural English; write OK if it was already correct and natural, or if there is no learner message yet>\nNOTE: <if FIX is not OK: one or two short sentences in Japanese explaining the main correction; otherwise leave empty>';
  const msgs = [{ role: 'user', content: sys + '\n\n(The conversation starts now. You speak first.)' }];
  const log = h('div', { class: 'chat' }); let turns = 0, busy = false, counted = false, started = false;
  const ta = h('textarea', { class: 'field', id: 'chat-in', rows: '1', placeholder: '英語で返事を書く', 'aria-label': '英語で返事を書く', autocapitalize: 'off' });
  const send = h('button', { class: 'icon-btn', 'aria-label': '送る', style: { background: 'var(--btn)', color: 'var(--btn-ink)', borderColor: 'var(--btn)' } }, icon('send'));
  const mic = micBtn(t => { ta.value = t; ta.focus(); }, t => { ta.value = t; });
  const hint = h('button', { class: 'btn ghost small' }, icon('bulb'), '返事のヒント');
  const scroll = () => { const m = document.getElementById('main'); m.scrollTop = m.scrollHeight; };
  async function turn(userBubble) {
    busy = true; send.disabled = true;
    const wait = h('div', { class: 'msg' }, h('div', { class: 'bubble' }, h('span', { class: 'spinner' }))); log.append(wait); scroll();
    try {
      const raw = await AI.ask(msgs); if (!String(raw || '').trim()) throw new Error('empty');
      msgs.push({ role: 'assistant', content: raw }); started = true;
      const t = parseTurn(raw);
      if (userBubble && t.fix && !sameText(t.fix, userBubble._text) && !isJa(userBubble._text)) { Miss.addFix(userBubble._text, t.fix, t.note); Store.saveP(); }
      if (userBubble) userBubble.append(t.fix && !sameText(t.fix, userBubble._text) ? h('div', { class: 'fix' }, h('b', null, 'こう言うともっと自然'), h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, h('div', { class: 'en grow' }, t.fix), spk(t.fix, { small: true })), t.note ? h('div', null, t.note) : null) : t.checked && !isJa(userBubble._text) ? h('div', { class: 'sub', style: { color: 'var(--ok)' } }, '○ 自然な英語です') : null);
      const ja = h('div', { class: 'sub', hidden: true }, t.ja);
      wait.replaceChildren(h('div', { class: 'bubble' }, t.reply), h('div', { class: 'row', style: { gap: '6px' } }, spk(t.reply, { small: true }), t.ja ? h('button', { class: 'btn ghost small', onclick: () => { ja.hidden = !ja.hidden; } }, '和訳') : null), ja);
      if (Store.p.autoplay && log.isConnected) Sound.say(t.reply);
    } catch (e) { wait.replaceChildren(h('div', { class: 'sub' }, AI.err(e)), started ? null : h('button', { class: 'btn small', onclick: () => { if (started || busy) return; wait.remove(); turn(null); } }, 'もう一度')); if (msgs[msgs.length - 1].role === 'user' && msgs.length > 1) msgs.pop(); }
    busy = false; send.disabled = false; if (log.isConnected) scroll();
  }
  function submit() {
    const text = ta.value.trim(); if (!text || busy) return;
    ta.value = ''; const b = h('div', { class: 'msg me' }, h('div', { class: 'bubble' }, text)); b._text = text; log.append(b);
    msgs.push({ role: 'user', content: text }); turns++;
    if (turns === 3 && !counted) { counted = true; P().today.sp++; Store.addXp(20); Store.saveP(); toast('会話 3 往復 +20 XP'); }
    turn(b);
  }
  send.onclick = submit;
  hint.onclick = async () => {
    if (busy || !started) return; hint.disabled = true;
    const box = h('div', { class: 'msg', style: { maxWidth: '100%' } }, h('div', { class: 'sub' }, h('span', { class: 'spinner' }))); log.append(box); scroll();
    try {
      const last = parseTurn(msgs[msgs.length - 1].content).reply;
      const t = await AI.ask('A Japanese learner of English (CEFR ' + lv + ') is in a conversation and does not know how to answer. The partner just said: "' + last + '"\nGive 3 different short replies the learner could say, suited to level ' + lv + '. Output exactly 3 lines, each: <English reply> | <Japanese translation>. No numbering, no other text.');
      const lines = t.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 3);
      box.replaceChildren(h('div', { class: 'sub' }, 'こんなふうに返せます (押すと入力欄に入ります)'), lines.map(ln => { const [en, ja] = ln.split('|').map(x => (x || '').trim()); return h('button', { class: 'btn ghost small', style: { justifyContent: 'flex-start', textAlign: 'left', minHeight: '0', padding: '6px 10px' }, onclick: () => { ta.value = en; ta.focus(); } }, h('span', null, h('span', { class: 'en' }, en), ja ? h('div', { class: 'small muted' }, ja) : null)); }));
    } catch (e) { box.replaceChildren(h('div', { class: 'sub' }, AI.err(e))); }
    hint.disabled = false; scroll();
  };
  App.keys = e => { if (e.key === 'Enter' && !e.shiftKey && document.activeElement === ta) { e.preventDefault(); submit(); } };
  root.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'stack-s' }, h('button', { class: 'back', onclick: () => { Sound.stop(); App.keys = null; chatPick(root); } }, icon('left'), '場面を選び直す'), h('h1', { class: 'h-page' }, scene.t), h('p', { class: 'small muted' }, '間違いを気にせず、まず送ってみましょう。レベル ' + lv + ' に合わせて話します。')),
    log, h('div', { class: 'row' }, hint), h('div', { class: 'composer' }, ta, mic, send)));
  turn(null);
}

/* ---------- 英作文の添削 ---------- */
function writing(root) {
  const lv = P().level, topics = WRITE_TOPICS[lv]; let topic = topics[0];
  const ta = h('textarea', { class: 'field', id: 'write-in', rows: '6', placeholder: 'ここに英語で書く', 'aria-label': '英作文', style: { minHeight: '160px' } });
  const out = h('div'), go = h('button', { class: 'btn primary' }, '添削してもらう');
  const chips = h('div', { class: 'stack-s' });
  const drawTopics = () => chips.replaceChildren(...topics.concat(['自由に書く']).map(t => h('button', { class: 'chip', style: { borderRadius: '12px', textAlign: 'left' }, 'aria-pressed': String(t === topic), onclick: () => { topic = t; drawTopics(); } }, t)));
  drawTopics();
  go.onclick = async () => {
    const text = ta.value.trim(); if (text.length < 3) { toast('英文を書いてから押してください'); return; }
    go.disabled = true; const box = h('div', { class: 'card prose' }, h('span', { class: 'spinner' })); out.replaceChildren(box);
    try {
      const res = await AI.ask('あなたは日本人に英語を教える、経験豊富で親切なネイティブの先生です。学習者 (CEFR ' + lv + ') が書いた英作文を添削してください。\n\nお題: ' + topic + '\n学習者の英文:\n' + text + '\n\n次の見出しをこの順番で使い、日本語で答えてください。Markdown の記号 (#, *, ` など) は使わないでください。\n\n【よかった点】\n1〜2 文で具体的に。\n\n【添削後の英文】\n学習者の文をできるだけ生かして、誤りを直した全文 (英語)。\n\n【直した所】\n「元の表現 → 直した表現: 理由」を 1 行ずつ。重要なものから最大 6 個。\n\n【もっと自然な言い方】\nネイティブならこう書く、という全文 (英語)。レベル ' + lv + ' の学習者が次に目指せる範囲で。\n\n【次に意識すること】\n1 つだけ、短く。\n\n最後に、学習者がもう一度練習すべき文を最大 3 つ選び、1 行ずつ次の形で書いてください (この行は画面には出ません)。文法や語法の誤りがあった文だけを選び、誤りがなければ 1 行も書かないでください。\nFIX: 学習者の元の 1 文 || 直した 1 文 || 理由 (日本語で 1 文)', { onText: ({ text }) => { if (text) box.textContent = text.replace(/\n\s*(?:[-*・]|\d+[.)])?\s*\**FIX\**\s*[:：][\s\S]*$/i, ''); }, modelTier: 'default' });
      if (!String(res || '').trim()) throw new Error('empty');
      const FIXRE = /^\s*(?:[-*・]|\d+[.)])?\s*\**FIX\**\s*[:：]\**\s*/i, lab = x => x.trim().replace(/^(?:学習者の)?(?:元の|直した|添削後の)\s*\d*\s*文\s*[:：]\s*|^理由\s*[:：]\s*/, '');
      const fixes = res.split('\n').filter(l => FIXRE.test(l)).map(l => l.replace(FIXRE, '').split(/\s*\|{1,2}\s*/).map(lab)).filter(f => f.length >= 2).slice(0, 3);
      fixes.forEach(f => Miss.addFix(f[0], f[1], f[2]));
      box.textContent = res.split('\n').filter(l => !FIXRE.test(l)).join('\n').trim();
      if (fixes.length) out.append(h('div', { class: 'small muted' }, '直された文 ' + fixes.length + ' つを「苦手のやり直し」に入れました。明日、もう一度書いてみましょう。'));
      Store.saveP(); if (!go._x) { go._x = 1; P().today.sp++; Store.addXp(20); Store.saveP(); toast('添削 +20 XP'); }
    } catch (e) { box.textContent = AI.err(e); }
    go.disabled = false;
  };
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead('英作文の添削', '短くて構いません。書いて、直されて、言い直す。これがいちばん速く書けるようになる道です。', 'speak'),
    h('div', { class: 'ai-only' }, h('div', { class: 'stack' }, h('div', { class: 'eyebrow' }, 'お題 (' + lv + ')'), chips, ta, h('div', { class: 'row' }, go), out)),
    h('div', { class: 'card flat small muted no-ai' }, '英作文の添削は、Claude にサインインしてこのページを開くと使えます。')));
}
