'use strict';
/* 画面: ホーム、レベル診断、単語、文法、リスニング、リーディング、発音、スキル、記録 */

const Views = {};
const P = () => Store.p;
const isDone = (kind, id) => { const r = P()[kind][id]; return !!r && (kind !== 'g' || r.s >= 70); };
function nextItem(list, kind) {
  const open = list.filter(x => !isDone(kind, x.id)); if (!open.length) return null;
  if (!open[0].lv) return open[0];
  const li = LEVELS.indexOf(P().level);
  return open.find(x => x.lv === P().level) || open.filter(x => LEVELS.indexOf(x.lv) < li).pop() || open[0];
}
function levelPct(lv) {
  const I = App.idx, parts = [];
  if (I.words[lv]) parts.push(Math.min(1, SRS.counts(lv).seen / I.words[lv]));
  for (const [key, kind] of [['grammar', 'g'], ['listening', 'l'], ['reading', 'rd']]) {
    const xs = I[key].filter(x => x.lv === lv); if (xs.length) parts.push(xs.filter(x => isDone(kind, x.id)).length / xs.length);
  }
  return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 0;
}
const HEAD_IC = { '単語': ['cards', 'words'], '文法': ['pencil', 'grammar'], 'リスニング': ['ear', 'listen'], 'リーディング': ['book', 'read'], '発音': ['wave', 'sound'], '話す・書く': ['chat', 'speak'], '記録': ['chart', 'stats'], 'スキル': ['grid', 'skills'], 'レベル診断': ['bulb', 'home'], '使い方と道しるべ': ['book', 'home'] };
function pageHead(title, sub, back) {
  return h('div', { class: 'stack-s' }, back ? h('button', { class: 'back', onclick: () => App.go(back) }, icon('left'), '戻る') : null, h('h1', { class: 'h-page' }, HEAD_IC[title] ? icTile(HEAD_IC[title][0], HEAD_IC[title][1]) : null, title), sub ? h('p', { class: 'muted' }, sub) : null);
}
function levelChips(cur, onPick) {
  return h('div', { class: 'chips', role: 'group', 'aria-label': 'レベル' }, LEVELS.map(l => h('button', { class: 'chip', 'aria-pressed': String(l === cur), onclick: () => onPick(l) }, h('span', { class: 'en' }, l), ' ', LEVEL_INFO[l].name)));
}
function doneMark(score) { return h('span', { class: 'item-s' }, score != null ? h('span', { class: 'num' }, score + '%') : null, hanamaru(false)); }
function loading(root) { root.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'empty' }, h('span', { class: 'spinner' })))); }
function loadFail(root) { root.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'card empty' }, '教材を読み込めませんでした。通信を確認して、ページを開き直してください。'))); }

/* ---------- ホーム ---------- */
Views.home = function (root) {
  const p = P(), I = App.idx, lv = p.level, t = p.today;
  const due = SRS.dueCount(), seen = SRS.totalSeen();
  const newLeft = Math.max(0, Math.min(p.newPerDay - t.n, I.words[lv] - SRS.counts(lv).seen));
  const g = nextItem(I.grammar, 'g'), l = nextItem(I.listening, 'l'), r = nextItem(I.reading, 'rd'), s = nextItem(I.pron, 'pr');
  const steps = [];
  if (seen) steps.push({ k: 'words', ic: 'cards', t: due ? due + ' 語を復習する' : '復習', d: due ? '忘れかけた頃に思い出すと、いちばん記憶に残ります' : '今日の復習は終わりました', done: !due, go: () => App.go('words-review') });
  const missDue = Miss.due().length;
  if (missDue) steps.push({ k: 'grammar', ic: 'bulb', t: '苦手を ' + missDue + ' 問やり直す', d: '前に間違えた問題や、直された文だけを、日をあけてもう一度', done: false, go: () => App.go('retry') });
  const rvDue = typeof Review !== 'undefined' ? Review.due().length : 0;
  if (rvDue || t.rv) steps.push({ k: 'grammar', ic: 'check', t: t.rv ? 'おさらい' : 'おさらいを 1 回', d: t.rv ? '今日のおさらいは終わりました' : '前に終えた文法・聞く・読むから、忘れかけた頃に数問だけ', done: !!t.rv, go: () => App.go('review') });
  steps.push({ k: 'words', ic: 'cards', t: newLeft ? '新しい単語を ' + newLeft + ' 語覚える' : '新しい単語', d: lv + ' の単語と表現。音声と例文つき', done: !newLeft, go: () => App.go('words-new') });
  if (g) steps.push({ k: 'grammar', ic: 'pencil', t: '文法: ' + g.title, d: g.goal, done: t.g.some(x => isDone('g', x)), go: () => App.go('grammar-' + g.id) });
  if (l) steps.push({ k: 'listen', ic: 'ear', t: 'リスニング: ' + l.title, d: l.lv + ' ・ まず聞いて、内容の質問に答える', done: t.l.length > 0, go: () => App.go('listen-' + l.id) });
  if (today() % 2 && s) steps.push({ k: 'sound', ic: 'wave', t: '発音: ' + s.title, d: s.goal, done: t.pr.length > 0, go: () => App.go('sound-' + s.id) });
  else if (r) steps.push({ k: 'read', ic: 'book', t: 'リーディング: ' + (r.titleJa || r.title), d: r.lv + ' ・ ' + r.genre + ' ・ 約 ' + r.wc + ' 語', done: t.rd.length > 0, go: () => App.go('read-' + r.id) });
  steps.push({ k: 'speak', ic: 'chat', t: '話す・書く', d: '瞬間英作文、役になって話す、英作文など', done: t.sp > 0, go: () => App.go('speak') });
  const nextStep = steps.find(x => !x.done);
  const doneN = steps.filter(x => x.done).length, streak = Store.streak();

  const ladder = h('div', { class: 'ladder' }, LEVELS.map(L => {
    const pct = levelPct(L), cls = L === lv ? ' now' : LEVELS.indexOf(L) < LEVELS.indexOf(lv) ? ' done' : '';
    return h('div', { class: 'rung' + cls, title: L + ' ' + LEVEL_INFO[L].desc }, h('b', null, L), h('span', null, LEVEL_INFO[L].short || LEVEL_INFO[L].name), h('div', { class: 'mini' }, h('i', { style: { width: Math.round(pct * 100) + '%' } })));
  }));
  const li = LEVELS.indexOf(lv);
  const levelUp = levelPct(lv) >= 0.6 && !(p.exam[lv] && p.exam[lv].s >= 80) ? h('div', { class: 'card row between' }, h('div', { class: 'grow' }, h('b', null, lv + ' の修了テストに挑戦できます'), h('div', { class: 'small muted' }, '単語・文法・聞き取り・読解で 8 割とれたら、' + (li < 5 ? LEVELS[li + 1] + ' (' + LEVEL_INFO[LEVELS[li + 1]].name + ') に進みます。' : 'このアプリは卒業です。'))),
    h('button', { class: 'btn primary', onclick: () => App.go('exam') }, 'テストを受ける')) : null;

  const onboard = p.onboarded ? null : h('div', { class: 'card stack' },
    h('h2', { class: 'h-sec' }, 'はじめに、いまのレベルを決めましょう'),
    h('p', { class: 'muted small' }, 'レベルに合った単語・文法・教材が毎日のメニューに並びます。あとからいつでも変えられます。'),
    h('div', { class: 'grid2' },
      h('button', { class: 'btn', onclick: () => { p.level = 'A1'; p.onboarded = true; Store.saveP(); App.render(); } }, '英語は初めて (A1 から)'),
      h('button', { class: 'btn primary', onclick: () => App.go('placement') }, 'レベル診断を受ける (約 5 分)')),
    h('div', { class: 'stack-s' }, h('div', { class: 'small muted' }, '自分で選ぶ'), levelChips(null, L => { p.level = L; p.onboarded = true; Store.saveP(); App.render(); })));

  root.replaceChildren(h('div', { class: 'wrap' },
    h('div', { class: 'stack hero' },
      h('div', { class: 'greet' }, mascot(), h('div', { class: 'stack-s' },
        h('h1', null, (hr => hr < 4 ? 'こんばんは！' : hr < 11 ? 'おはよう！' : hr < 18 ? 'こんにちは！' : 'こんばんは！')(new Date().getHours())),
        h('p', null, !nextStep ? '今日のメニューは全部できました。はなまる！' : doneN ? 'いい調子。あと ' + (steps.length - doneN) + ' つです。' : streak > 1 ? '今日も少しだけ、進めましょう。' : '1 日 10 分から。気楽にいきましょう。'),
        streak > 0 ? h('div', null, h('span', { class: 'streak' }, icon('flame'), streak + ' 日連続')) : null)),
      ladder,
      h('p', { class: 'small muted' }, 'いまは ', h('b', { class: 'en' }, lv), ' ', LEVEL_INFO[lv].name, ' ・ ', LEVEL_INFO[lv].desc)),
    onboard, levelUp,
    p.onboarded && !p.guide ? h('div', { class: 'card flat row between' }, h('div', { class: 'grow' }, h('b', null, 'はじめての方へ'), h('div', { class: 'small muted' }, '3 分で読める使い方と、レベルごとの道しるべがあります。')), h('button', { class: 'btn small', onclick: () => App.go('guide') }, '読む'), h('button', { class: 'icon-btn s', 'aria-label': '閉じる', onclick: () => { p.guide = true; Store.saveP(); App.render(); } }, icon('x'))) : null,
    h('div', { class: 'card stack' },
      h('div', { class: 'row between' }, h('h2', { class: 'h-sec' }, '今日のメニュー', h('span', { class: 'small muted num' }, doneN + ' / ' + steps.length)),
        nextStep ? h('button', { class: 'btn primary', onclick: nextStep.go }, doneN ? 'つづきから' : 'はじめる', icon('right')) : h('span', { class: 'item-s' }, '今日は全部完了', hanamaru(false))),
      h('div', { class: 'menu' }, steps.map(x => h('button', { class: 'step k-' + x.k + (x.done ? ' done' : ''), onclick: x.go },
        h('span', { class: 'ic-tile' }, x.done ? hanamaru(false) : icon(x.ic)),
        h('span', null, h('div', { class: 'step-t' }, x.t), h('div', { class: 'step-d' }, x.d)),
        h('span', { class: 'step-go' }, x.done ? 'できた' : '', icon('right')))))),
    h('div', { class: 'stats3' },
      h('div', { class: 'card flat stat k-listen' }, h('b', null, streak), h('span', null, '日連続')),
      h('div', { class: 'card flat stat k-words' }, h('b', null, seen), h('span', null, '覚えた単語・表現')),
      h('div', { class: 'card flat stat k-read' }, h('b', null, p.xp), h('span', null, 'XP'))),
    h('p', { class: 'small muted' }, '教材: 単語・表現 ', h('span', { class: 'num' }, LEVELS.reduce((a, L) => a + I.words[L], 0)), ' ・ 文法 ', I.grammar.length, ' レッスン ・ リスニング ', I.listening.length, ' 本 ・ リーディング ', I.reading.length, ' 本 ・ 発音 ', I.pron.length, ' レッスン')));
};

/* ---------- レベル診断 ---------- */
/* やさしいレベルから 6 問ずつ。4 問以上正解なら次のレベルへ進み、届かなかったレベルがスタート地点になる */
Views.placement = async function (root) {
  const body = h('div'), score = {}, hear = Sound.sure, N = hear ? 7 : 6, PASS = hear ? 5 : 4;
  const finish = res => {
    P().level = res; P().onboarded = true; Store.saveP(); App.nav();
    body.replaceChildren(h('div', { class: 'session' }, h('div', { class: 'card done-box' },
      h('div', { class: 'eyebrow' }, 'あなたのスタート地点'), h('div', { class: 'big-score' }, res), h('p', null, h('b', null, LEVEL_INFO[res].name), ' ・ ', LEVEL_INFO[res].desc),
      h('div', { class: 'stack-s', style: { width: '100%', maxWidth: '320px' } }, LEVELS.filter(l => score[l] != null).map(l => h('div', { class: 'kv' }, h('span', { class: 'en' }, l), h('div', { class: 'bar' }, h('i', { style: { width: score[l] / N * 100 + '%' } })), h('span', { class: 'num small' }, score[l] + ' / ' + N)))),
      h('p', { class: 'small muted' }, N + ' 問中 ' + PASS + ' 問に届かなかった最初のレベルから始めます。合わないと感じたら「記録」でいつでも変えられます。'),
      h('button', { class: 'btn primary', onclick: () => App.go('home') }, '今日のメニューへ'))));
  };
  const round = async i => {
    const lv = LEVELS[i]; body.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spinner' })));
    let qs = [];
    try {
      const words = (await Data.words(lv)).filter(w => !/\s/.test(w.w) && (w.f || 3) <= 3), gram = await Data.grammar(lv);
      for (const w of shuffle(words).slice(0, 3)) {
        const others = shuffle(words.filter(x => x.ja !== w.ja && x.pos === w.pos)).slice(0, 3).map(x => x.ja);
        const c = shuffle([w.ja].concat(others));
        qs.push({ t: 'mc', pre: lv + ' ・ 単語の意味', q: w.w, c, a: c.indexOf(w.ja) });
      }
      const mcs = gram.flatMap(g => g.drills.filter(d => d.t === 'mc'));
      for (const d of shuffle(mcs).slice(0, hear ? 2 : 3)) qs.push(Object.assign({}, d, { pre: lv + ' ・ 文法' }));
      if (hear) { // 聞き取り: 例文を聞いて、意味を選ぶ
        const pool = shuffle((await Data.words(lv)).filter(w => { const n = w.ex.split(/\s+/).length; return n >= 5 && n <= 13 && !/\n/.test(w.ex); }));
        for (let k = 0; k < 2; k++) { const four = pool.slice(k * 4, k * 4 + 4); if (four.length < 4) break; const c = shuffle(four.map(w => w.exja)); qs.push({ t: 'mc', pre: lv + ' ・ 聞き取り', q: '聞こえた文の意味はどれですか?', c, a: c.indexOf(four[0].exja), say: four[0].ex, auto: true }); }
      }
    } catch (e) { return loadFail(root); }
    runDrills(body, shuffle(qs), { test: true, onExit: () => App.go('home'), onDone: (pct, right) => { score[lv] = right; if (right >= PASS && i < 5) round(i + 1); else finish(right >= PASS ? 'C2' : lv); } });
  };
  body.append(h('div', { class: 'wrap' }, pageHead('レベル診断', null, 'home'), h('div', { class: 'card stack' },
    h('p', null, hear ? '単語・文法・聞き取りの 4 択問題を、やさしいレベルから 7 問ずつ出します。5 問以上正解すると次のレベルに進み、届かなかった所で終わります (最大 42 問)。聞き取りの問題は音が出ます。' : '単語と文法の 4 択問題を、やさしいレベルから 6 問ずつ出します。4 問以上正解すると次のレベルに進み、届かなかった所で終わります (最大 36 問)。'),
    h('p', { class: 'muted small' }, 'わからない問題は、当てずっぽうで答えずに「わからない」を選んでください。そのほうが正確に測れます。'),
    h('button', { class: 'btn primary', onclick: () => round(0) }, '診断を始める'))));
  root.replaceChildren(body);
};

/* ---------- 使い方と道しるべ ---------- */
const ROAD = {
  A1: ['約 100 時間', 'あいさつ、自己紹介、買い物の一言ができる', '毎日「新しい単語」と文法 1 レッスン。発音の L/R、TH を早めにやっておくと後が楽です。', 'まだ外の教材は要りません。このアプリの音声をまねして声に出すことだけ続けましょう。'],
  A2: ['約 200 時間', '旅行や日常の用事を、短い文でこなせる', '瞬間英作文を毎日 10 問。リスニングは「聞いて答える」のあと必ず「声に出す」まで。', 'やさしい英語の絵本や、子ども向けの短い動画を字幕つきで見始めましょう。'],
  B1: ['約 400 時間', '知っている話題なら、会話と文章でやりとりできる', '書き取りと AI 英会話を週に 3 回。間違いは「苦手をやり直す」で必ず消します。', '好きな分野のやさしい記事を「自分の英文を読む」に貼って読みます。英語字幕でドラマを 1 話。'],
  B2: ['約 600 時間', '仕事や学校で、準備なしに意見を言える', '英作文の添削を週に 2 回。句動詞とイディオムの単語を優先して覚えます。', 'ポッドキャストやニュースを毎日 15 分。字幕なしで聞き、分からない所だけ字幕で確かめます。'],
  C1: ['約 800 時間', '複雑な話題を、流れるように正確に扱える', '知らない語は AI に調べてもらって自分の単語に。C1 のリーディングで皮肉や含みを読む練習を。', 'ここからは量が決め手です。本を月に 1 冊、映画や講演を週に数時間。アプリは復習と弱点直しに使います。'],
  C2: ['1,000 時間以上', 'ネイティブと同じ速さで読み、冗談や言外の意味も分かる', '修了テストに合格したら、復習と「自分の英文を読む」だけ続ければ十分です。', '仕事、趣味、人づきあいを英語で行う時間そのものが学習です。アプリだけではこの段階に届きません。']
};
Views.guide = function (root) {
  const p = P(); if (!p.guide) { p.guide = true; Store.saveP(); }
  const step = (ic, k, t, d) => h('div', { class: 'row', style: { flexWrap: 'nowrap', alignItems: 'flex-start' } }, icTile(ic, k), h('div', { class: 'grow' }, h('b', null, t), h('div', { class: 'small muted' }, d)));
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead('使い方と道しるべ', null, 'home'),
    h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, '毎日やること'),
      step('home', 'home', '1. ホームの「今日のメニュー」を上から順に', '復習、新しい単語、文法、聞く・読む・話すが 1 つずつ並びます。全部で 20〜30 分、時間がない日は復習だけでも構いません。'),
      step('cards', 'words', '2. 単語は「どのくらい思い出せたか」を正直に', '「もう一度」を選んだ語はすぐ、「できた」語は日をあけて出ます。背伸びして「簡単」を押すと、忘れた頃に出てこなくなります。'),
      step('bulb', 'grammar', '3. 間違いは翌日の「苦手をやり直す」で消す', '文法、聞き取り、読解、書き取り、発音、直された英文。間違えたものは自動でたまり、3 回続けて正解すると消えます。'),
      step('check', 'grammar', '4. 終えたレッスンは「おさらい」で戻ってくる', '文法・聞く・読むは、終えてから 3 日後、7 日後…と間をあけて数問だけ出ます。覚えていれば間隔が広がります。'),
      step('chat', 'speak', '5. 声に出す・書く', '「話す・書く」で、会話の役になって話す練習と、模範解答つきの英作文ができます。録音して自分の声を聞くと、思っているより弱い音に気づけます。'),
      step('chart', 'stats', '6. 教材が進んだら修了テスト', '単語・文法・聞き取り・読解で 8 割とれたら次のレベルへ。レベルは「記録」でいつでも手で変えられます。')),
    h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, 'レベルごとの道しるべ'),
      h('p', { class: 'small muted' }, '時間は、ゼロからそのレベルに届くまでの学習時間の大まかな目安です。日本語を母語とする人は、これより長くかかることが多いです。'),
      LEVELS.map(L => h('div', { class: 'stack-s', style: { padding: '10px 0', borderTop: '2px solid var(--soft)' } },
        h('div', { class: 'row' }, h('span', { class: 'lv' }, L), h('b', null, LEVEL_INFO[L].name), h('span', { class: 'small muted' }, ROAD[L][0]), L === p.level ? h('span', { class: 'streak' }, 'いまここ') : null),
        h('div', null, ROAD[L][1]),
        h('div', { class: 'small' }, h('b', null, 'アプリで: '), ROAD[L][2]), h('div', { class: 'small' }, h('b', null, 'アプリの外で: '), ROAD[L][3])))),
    h('div', { class: 'card stack-s' }, h('h2', { class: 'h-sec' }, '音声・マイク・AI について'), h('p', { class: 'small' }, 'お手本の音声は合成音声です。マイクと AI (英会話、添削、単語調べ、教材づくり) は、Claude にサインインして開いたときに使えます。使えない環境では、そのボタンが出ません。')),
    h('div', { class: 'card row between' }, h('div', { class: 'grow' }, h('b', null, 'はじめに、音が出るか確かめましょう'), h('div', { class: 'small muted' }, '音声・マイク・録音が、この端末で使えるかを 1 分で確かめられます。')), h('button', { class: 'btn small', onclick: () => App.go('check') }, '動作チェック')),
    h('button', { class: 'btn primary', onclick: () => App.go('home') }, '今日のメニューへ')));
};

/* ---------- 修了テスト ---------- */
/* いまのレベルの単語・文法・聞き取り・読解をまとめて出す。8 割で合格し、次のレベルへ進む */
Views.exam = async function (root, id) {
  const lv = LEVELS.includes(id) ? id : P().level, li = LEVELS.indexOf(lv), I = App.idx, hear = Sound.sure;
  const SEC = { v: '単語', g: '文法', l: '聞き取り', r: '読解' };
  const start = async () => {
    loading(root);
    let qs = [];
    try {
      const words = (await Data.words(lv)).filter(w => !/\s/.test(w.w));
      for (const w of shuffle(words).slice(0, 10)) { const c = shuffle([w.ja].concat(shuffle(words.filter(x => x.ja !== w.ja && x.pos === w.pos)).slice(0, 3).map(x => x.ja))); qs.push({ t: 'mc', _s: 'v', pre: '単語の意味', q: w.w, c, a: c.indexOf(w.ja) }); }
      const mcs = (await Data.grammar(lv)).flatMap(g => g.drills.filter(d => d.t === 'mc'));
      for (const d of shuffle(mcs).slice(0, 8)) qs.push(Object.assign({}, d, { _s: 'g', pre: '文法' }));
      const pick = (list, kind) => { const xs = shuffle(list.filter(x => x.lv === lv)); return xs.find(x => !isDone(kind, x.id)) || xs[0]; };
      const lm = hear ? pick(I.listening, 'l') : null, rm = pick(I.reading, 'rd');
      if (lm) { const it = (await Data.listening()).find(x => x.id === lm.id); it.qs.forEach(q => qs.push(Object.assign({ t: 'mc' }, q, { _s: 'l', pre: '聞き取り (音声を聞いて答える)', ctx: () => h('div', { class: 'card flat row' }, h('button', { class: 'btn small', onclick: () => Sound.lines(scriptLines(it), {}) }, icon('speaker'), '音声を聞く'), h('span', { class: 'small muted' }, '何度聞いても構いません')) }))); }
      if (rm) { const it = (await Data.reading()).find(x => x.id === rm.id); it.qs.forEach(q => qs.push(Object.assign({ t: 'mc' }, q, { _s: 'r', pre: '読解', ctx: () => textCtx(it, true) }))); }
    } catch (e) { return loadFail(root); }
    const got = {}, all = {}; qs.forEach(q => { all[q._s] = (all[q._s] || 0) + 1; });
    runDrills(root, qs, { test: true, onExit: () => App.go('home'),
      onAnswer: (d, ok) => { if (ok) got[d._s] = (got[d._s] || 0) + 1; },
      onDone: (pct, right, total) => {
        const pass = pct >= 80, best = Math.max(pct, (P().exam[lv] || {}).s || 0), up = pass && lv === P().level && li < 5;
        P().exam[lv] = { s: best, t: Date.now() }; if (up) P().level = LEVELS[li + 1]; Store.addXp(30); Store.saveP();
        root.replaceChildren(h('div', { class: 'session' }, h('div', { class: 'card done-box' }, pass ? hanamaru(true) : null,
          h('div', { class: 'eyebrow' }, lv + ' 修了テスト'), h('div', { class: 'big-score' }, pct + '%'), h('p', null, h('b', null, pass ? '合格です!' : 'あと少し。合格は 80% です。')),
          h('div', { class: 'stack-s', style: { width: '100%', maxWidth: '320px' } }, Object.keys(SEC).filter(k => all[k]).map(k => h('div', { class: 'kv' }, h('span', null, SEC[k]), h('div', { class: 'bar' }, h('i', { style: { width: (got[k] || 0) / all[k] * 100 + '%' } })), h('span', { class: 'num small' }, (got[k] || 0) + ' / ' + all[k])))),
          h('p', { class: 'small muted' }, pass ? (up ? LEVELS[li + 1] + ' (' + LEVEL_INFO[LEVELS[li + 1]].name + ') に進みました。+30 XP' : '+30 XP。' + (li === 5 ? 'いちばん上のレベルまで身につきました。' : '')) : '点が低かった分野を練習してから、もう一度挑戦しましょう。問題は毎回変わります。+30 XP'),
          h('div', { class: 'row', style: { justifyContent: 'center' } }, pass ? null : h('button', { class: 'btn', onclick: () => Views.exam(root, lv) }, 'もう一度受ける'), h('button', { class: 'btn primary', onclick: () => App.go('home') }, 'ホームへ')))));
        App.nav();
      } });
  };
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead(lv + ' 修了テスト', LEVEL_INFO[lv].name + 'の内容が身についたかを確かめます。', 'home'), h('div', { class: 'card stack' },
    h('p', null, '単語 10 問、文法 8 問、' + (hear ? '聞き取り 1 本、' : '') + '読解 1 本。全部で 15 分ほどです。途中で正解は出ません。'),
    h('p', null, h('b', null, '80% 以上で合格'), li < 5 ? 'し、' + LEVELS[li + 1] + ' に進みます。' : 'です。'),
    hear ? null : h('p', { class: 'small muted' }, 'この環境では音声を再生できないため、聞き取りは出ません。'),
    P().exam[lv] ? h('p', { class: 'small muted' }, 'これまでの最高点 ' + P().exam[lv].s + '%') : null,
    h('button', { class: 'btn primary', onclick: start }, 'テストを始める'))));
};

/* ---------- 苦手の再出題 ---------- */
Views.retry = function (root) { Miss.session(root, () => App.go('home')); };

/* ---------- 単語 ---------- */
Views.words = function (root, sub) {
  const p = P(), exit = () => App.go(sub ? 'home' : 'words');
  if (sub === 'review') return vocabSession(root, { lv: p.level, newCount: 0, onExit: exit });
  if (sub === 'new') return vocabSession(root, { lv: p.level, newCount: Math.max(0, p.newPerDay - p.today.n), noReview: SRS.dueCount() === 0, onExit: exit });
  let lv = Views._wlv || p.level, kind = 'all', query = '', shown = 60;
  const body = h('div', { class: 'stack' });
  const due = SRS.dueCount(), left = Math.max(0, p.newPerDay - p.today.n);
  const KINDS = [['all', 'すべて'], ['word', '単語'], ['phr', '句動詞'], ['idiom', 'イディオム'], ['col', 'コロケーション'], ['exp', '会話表現']];
  async function draw() {
    Views._wlv = lv;
    const c = SRS.counts(lv), total = App.idx.words[lv];
    body.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spinner' })));
    let list; try { list = await Data.words(lv); } catch (e) { body.replaceChildren(h('div', { class: 'card empty' }, '単語データを読み込めませんでした。')); return; }
    /* 入力欄はそのままにして、結果の一覧だけを描き直す (変換中の文字を壊さないため) */
    const res = h('div', { class: 'stack' });
    const fill = () => {
      const filtered = list.filter(w => (kind === 'all' || (kind === 'word' ? !['phr', 'idiom', 'col', 'exp'].includes(w.pos) : w.pos === kind)) && (!query || w.w.toLowerCase().includes(query) || w.ja.includes(query)));
      const rows = h('div', { class: 'wlist' }, filtered.slice(0, shown).map(w => h('button', { class: 'wrow', onclick: () => wordSheet(w, draw) }, h('span', { class: 'en' }, w.w), h('span', { class: 'ja' }, w.ja), h('span', { class: 'dotst s' + SRS.status(w), title: ['まだ', '学習中', '定着'][SRS.status(w)] }))));
      res.replaceChildren(filtered.length ? rows : h('div', { class: 'stack' }, h('div', { class: 'empty' }, '単語帳には見つかりませんでした。'), query && /^[a-z][a-z' -]*$/.test(query) ? addWordBox(query, '') : null),
        ...(filtered.length > shown ? [h('button', { class: 'btn ghost', onclick: () => { shown += 120; fill(); } }, 'もっと見る (残り ' + (filtered.length - shown) + ')')] : []));
    };
    const search = h('input', { class: 'field jp', id: 'word-search', type: 'search', placeholder: '英語か日本語で探す', 'aria-label': '単語を探す', value: query });
    search.oninput = () => { clearTimeout(search._t); search._t = setTimeout(() => { query = search.value.trim().toLowerCase(); shown = 60; fill(); }, 200); };
    fill();
    body.replaceChildren(
      h('div', { class: 'card stack' },
        h('div', { class: 'row between' }, h('h2', { class: 'h-sec' }, h('span', { class: 'en' }, lv), LEVEL_INFO[lv].name + 'の単語・表現'), h('span', { class: 'small muted num' }, c.seen + ' / ' + total)),
        h('div', { class: 'bar' }, h('i', { style: { width: (total ? c.seen / total * 100 : 0) + '%' } })),
        h('div', { class: 'row small muted' }, h('span', { class: 'dotst s1' }), '学習中 ' + c.learning, h('span', { class: 'dotst s2' }), '定着 ' + c.mastered + ' (3 週間以上あけても思い出せた語)'),
        h('button', { class: 'btn', disabled: c.seen >= total, onclick: () => vocabSession(root, { lv, newCount: 10, noReview: true, onExit: () => App.render() }) }, lv + ' の新しい単語を 10 語学ぶ')),
      h('div', { class: 'stack' }, h('div', { class: 'chips' }, KINDS.map(([k, t]) => h('button', { class: 'chip', 'aria-pressed': String(k === kind), onclick: () => { kind = k; shown = 60; draw(); } }, t))), search, res));
  }
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead('単語', '忘れかける頃にもう一度出す「間隔反復」で、少ない回数で長く覚えます。'),
    h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, '今日の単語'),
      h('div', { class: 'stats3' }, h('div', { class: 'stat' }, h('b', null, due), h('span', null, '復習')), h('div', { class: 'stat' }, h('b', null, left), h('span', null, '新しい単語')), h('div', { class: 'stat' }, h('b', null, SRS.totalSeen()), h('span', null, '学習した合計'))),
      h('button', { class: 'btn primary wide', onclick: () => vocabSession(root, { lv: p.level, newCount: left, onExit: () => App.render() }) }, due + left ? '学習を始める' : '今日の分は完了。もう少し学ぶ')),
    levelChips(lv, L => { lv = L; shown = 60; root.querySelectorAll('.wrap > .chips .chip').forEach(b => b.setAttribute('aria-pressed', String(b.textContent.startsWith(L)))); draw(); }),
    body));
  draw();
};
function wordSheet(w, after) {
  const c = SRS.card(w);
  const st = c ? (c[0] <= today() ? '今日が復習日です' : '次の復習: ' + dayLabel(c[0]) + ' (' + (c[0] - today()) + ' 日後)') : 'まだ学習していません';
  const addBtn = h('button', { class: 'btn small', onclick: () => { Store.srs[w.lv][w.w] = [today(), 0, c ? c[2] : 2.5, 0, c ? c[4] : 0, Date.now()]; Store.save('srs-' + w.lv); toast('今日の復習に追加しました'); Sheet.close(); if (after) after(); } }, c ? '今日もう一度復習する' : '復習リストに追加する');
  Sheet.open(wordCard(w), h('div', { class: 'row between' }, h('span', { class: 'small muted' }, st), addBtn),
    h('button', { class: 'btn ghost small ai-only', onclick: () => AI.explain('単語: ' + w.w + ' (' + w.ja + ')\n例文: ' + w.ex, 'この単語の使い方、よく一緒に使う語、似た意味の語との違いを教えてください。') }, icon('bulb'), 'AI 先生にくわしく聞く'));
  if (Store.p.autoplay) Sound.say(w.w);
}

/* ---------- 文法 ---------- */
Views.grammar = async function (root, id) {
  if (!id) {
    let lv = Views._glv || P().level;
    const list = h('div', { class: 'list' });
    const draw = () => {
      Views._glv = lv;
      const xs = App.idx.grammar.filter(x => x.lv === lv);
      list.replaceChildren(...xs.map((x, i) => h('button', { class: 'item', onclick: () => App.go('grammar-' + x.id) }, h('span', { class: 'item-n' }, i + 1), h('span', null, h('div', { class: 'item-t' }, x.title), h('div', { class: 'item-d' }, x.goal)), isDone('g', x.id) ? doneMark(P().g[x.id].s) : icon('right'))));
      chips.replaceChildren(...levelChips(lv, L => { lv = L; draw(); }).childNodes);
    };
    const chips = h('div', { class: 'chips' });
    const md = Miss.due().length, mc = Miss.count();
    root.replaceChildren(h('div', { class: 'wrap' }, pageHead('文法', '短い解説を読んで、すぐ 10 問のドリルで使ってみます。70% 以上で花丸です。'),
      mc ? h('div', { class: 'card flat row between' }, h('div', { class: 'grow' }, h('b', null, '苦手リスト ' + mc + ' 問'), h('div', { class: 'small muted' }, md ? 'そのうち ' + md + ' 問が、今日やり直す日です。' : '次にやり直す日まで、少し間をあけています。')), md ? h('button', { class: 'btn primary small', onclick: () => App.go('retry') }, 'やり直す') : null) : null,
      chips, list));
    return draw();
  }
  loading(root);
  const meta = App.idx.grammar.find(x => x.id === id); if (!meta) return location.replace('#grammar');
  let L; try { L = (await Data.grammar(meta.lv)).find(x => x.id === id); } catch (e) { return loadFail(root); }
  if (!L) return loadFail(root);
  const lesson = () => {
    root.replaceChildren(h('div', { class: 'wrap lesson' },
      pageHead(L.title, null, 'grammar'),
      h('div', { class: 'row' }, h('span', { class: 'lv' }, L.lv), h('span', { class: 'small' }, h('b', null, 'ゴール: '), L.goal)),
      h('p', { class: 'body' }, L.intro),
      L.points.map((pt, i) => h('div', { class: 'card stack' }, h('h2', null, h('span', { class: 'en muted' }, (i + 1) + '. '), pt.h), h('p', { class: 'body' }, pt.body),
        h('div', { class: 'exlist' }, (pt.ex || []).map(e => h('div', { class: 'exline' }, h('div', null, h('div', { class: 'en' }, e.en), h('div', { class: 'ja' }, e.ja)), spk(e.en, { small: true })))))),
      L.mistakes && L.mistakes.length ? h('div', { class: 'card stack-s' }, h('h2', null, 'よくある間違い'), L.mistakes.map(m => h('div', { class: 'ngok' }, h('span', { class: 'tag x' }, '✕'), h('span', { class: 'x-t' }, m.ng), h('span', { class: 'tag o' }, '○'), h('span', { class: 'o-t' }, m.ok), h('span', { class: 'why' }, m.why)))) : null,
      h('div', { class: 'row' }, h('button', { class: 'btn primary grow', onclick: drills }, 'ドリルを始める (' + L.drills.length + ' 問)'),
        h('button', { class: 'btn ghost ai-only', onclick: more }, icon('pencil'), 'AI の追加問題 (5 問)'),
        h('button', { class: 'btn ghost ai-only', onclick: () => AI.explain('文法レッスン: ' + L.title + ' (' + L.lv + ')\n' + L.points.map(x => x.h + ': ' + x.body).join('\n'), 'このレッスンの内容を、別の言い方と新しい例文でもう一度説明してください。') }, icon('bulb'), 'AI 先生に質問'))));
    document.getElementById('main').scrollTop = 0;
  };
  /* 用意した 10 問を解き終えた後も練習できるよう、同じ文法項目の問題を AI に作ってもらう */
  const more = async () => {
    root.replaceChildren(h('div', { class: 'session' }, h('div', { class: 'card empty' }, h('span', { class: 'spinner' }), ' 新しい問題を作っています。20 秒ほどかかります…')));
    try {
      const res = Gen.parse(await AI.ask('You write grammar practice for a Japanese learner of English (CEFR ' + L.lv + ').\nGrammar point: ' + L.title + '\nGoal: ' + L.goal + '\nKey ideas:\n' + L.points.map(x => '- ' + x.h).join('\n') + '\nWrite 5 NEW multiple-choice questions that test this grammar point with fresh everyday sentences. Each question is an English sentence with one blank written as ___ and exactly 4 choices; exactly ONE choice must be grammatically correct and natural, the other three clearly wrong. "a" is the 0-based index of the correct choice and should vary. "why" explains in Japanese (1-2 sentences) why the answer is right.\nReturn ONLY one JSON object, no code fences: {"qs":[{"q":"...","c":["","","",""],"a":0,"why":"..."}]}', { modelTier: 'default' }));
      if (!Gen.okQs(res.qs)) throw new Error('format');
      runDrills(root, res.qs.slice(0, 5).map(q => ({ t: 'mc', q: String(q.q), c: q.c.map(String), a: q.a, why: typeof q.why === 'string' ? q.why : '', pre: 'AI が作った問題' })), { onExit: lesson,
        onDone: (pct, right, total, stage) => { Store.addXp(10); Store.saveP(); resultBox(stage, pct, right, total, { passMsg: '+10 XP', failMsg: '+10 XP。解説を読み直してから、もう一度どうぞ。', buttons: [h('button', { class: 'btn', onclick: more }, 'さらに 5 問'), h('button', { class: 'btn primary', onclick: lesson }, '解説に戻る')] }); } });
    } catch (e) { root.replaceChildren(h('div', { class: 'session' }, h('div', { class: 'card stack' }, h('p', null, e && e.code ? AI.err(e) : 'うまく作れませんでした。もう一度お試しください。'), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: more }, 'もう一度'), h('button', { class: 'btn primary', onclick: lesson }, '解説に戻る'))))); }
  };
  const drills = () => runDrills(root, L.drills, {
    onExit: lesson,
    onAnswer: (d, ok) => { if (!ok) Miss.add(id, L.drills.indexOf(d)); },
    onDone: (pct, right, total, stage) => {
      Store.mark('g', id, pct); if (pct >= 70) Store.addXp(20); Store.saveP();
      const nx = nextItem(App.idx.grammar, 'g');
      resultBox(stage, pct, right, total, { passMsg: 'レッスン完了です。+20 XP', buttons: [h('button', { class: 'btn', onclick: pct >= 70 ? lesson : drills }, pct >= 70 ? '解説を読み直す' : 'もう一度挑戦'), pct >= 70 && nx ? h('button', { class: 'btn', onclick: () => App.go('grammar-' + nx.id) }, '次のレッスン') : h('button', { class: 'btn', onclick: lesson }, '解説に戻る'), h('button', { class: 'btn primary', onclick: () => App.go('home') }, 'ホームへ')] });
    }
  });
  lesson();
};

/* ---------- リスニング ---------- */
Views.listen = async function (root, id) {
  if (!id) return listView(root, 'リスニング', '文字を見ずにまず聞き、質問に答えてからスクリプトで確かめます。', App.idx.listening, 'l', 'listen', x => [x.titleEn, x.mono ? 'ひとり語り' : '会話', x.n + ' 行'].filter(Boolean).join(' ・ '), '_llv');
  loading(root);
  let it; try { it = id.startsWith('ai-') ? Gen.find('l', id) : (await Data.listening()).find(x => x.id === id); } catch (e) { return loadFail(root); }
  if (!it) return location.replace('#listen');
  const mono = it.lines.every(l => l.sp === it.lines[0].sp);
  const say = i => ({ text: it.lines[i].en, voice: mono ? undefined : VOICE[it.lines[i].sp] });
  let tab = 'hear', speed = 1, curLine = -1;
  const body = h('div', { class: 'stack' }), tabs = h('div', { class: 'tabs2', role: 'tablist' });
  const TABS = [['hear', '聞いて答える'], ['script', 'スクリプト'], ['dict', '書き取り'], ['shadow', '声に出す']];
  const speedChips = () => h('div', { class: 'chips' }, [[0.8, 'ゆっくり'], [1, 'ふつう'], [1.2, '速い']].map(([v, t]) => h('button', { class: 'chip', 'aria-pressed': String(v === speed), onclick: e => { speed = v; e.currentTarget.parentNode.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, t)));
  const playAll = (btn, linesEl) => {
    if (Sound.playing) { Sound.stop(); btn.replaceChildren(icon('play')); mark(linesEl, -1); return; }
    btn.replaceChildren(icon('stop'));
    Sound.lines(it.lines.map((_, i) => say(i)), { rate: speed, onLine: i => mark(linesEl, i) }).then(() => { btn.replaceChildren(icon('play')); mark(linesEl, -1); });
  };
  const mark = (el, i) => { curLine = i; if (!el) return; el.querySelectorAll('.line').forEach((x, k) => x.classList.toggle('now', k === i)); };
  const linesEl = cls => h('div', { class: 'lines ' + (cls || '') }, it.lines.map((l, i) => h('div', { class: 'line ' + (l.sp === 'B' ? 'b' : 'a') }, h('span', { class: 'who' }, l.sp), h('div', null, h('div', { class: 'role' }, l.role), h('div', { class: 'en' }, l.en), h('div', { class: 'ja' }, l.ja)), h('button', { class: 'icon-btn s tts-only', 'aria-label': 'この行を聞く', onclick: () => Sound.lines([say(i)], { rate: speed }) }, icon('speaker')))));
  function draw() {
    Sound.stop(); App.keys = null; if (typeof Rec !== 'undefined') Rec.stopAll();
    tabs.replaceChildren(...TABS.map(([k, t]) => h('button', { role: 'tab', 'aria-selected': String(k === tab), onclick: () => { tab = k; draw(); } }, t)));
    if (tab === 'hear') {
      const ls = linesEl('hide-en'); const pb = h('button', { class: 'play-big', 'aria-label': '再生', onclick: () => playAll(pb, ls) }, icon('play'));
      const reveal = h('button', { class: 'btn ghost small', onclick: () => { ls.classList.toggle('hide-en'); reveal.textContent = ls.classList.contains('hide-en') ? 'スクリプトを見る' : 'スクリプトを隠す'; } }, 'スクリプトを見る');
      const qbox = h('div');
      const startQ = () => runDrills(qbox, it.qs.map((q, i) => Object.assign({ t: 'mc', _i: i }, q)), {
        onAnswer: (d, ok) => { if (!ok) Miss.addKey('L|' + id + '|' + d._i); },
        onDone: (pct, right, total, stage) => { Sound.stop(); Store.mark('l', id, pct); Store.addXp(15); Store.saveP(); resultBox(stage, pct, right, total, { passMsg: '+15 XP。スクリプトで聞き取れなかった所を確かめましょう。', failMsg: '+15 XP。スクリプトを見て、もう一度聞いてみましょう。', buttons: [h('button', { class: 'btn', onclick: () => { tab = 'script'; draw(); } }, 'スクリプトを見る'), h('button', { class: 'btn primary', onclick: () => App.go('home') }, 'ホームへ')] }); }
      });
      qbox.append(h('button', { class: 'btn primary wide', onclick: startQ }, '質問に答える (' + it.qs.length + ' 問)'));
      body.replaceChildren(
        h('div', { class: 'card stack' }, h('div', { class: 'player tts-only' }, pb, h('div', { class: 'grow stack-s' }, h('div', { class: 'small muted' }, 'まずは文字を見ずに 2〜3 回聞きましょう'), speedChips())),
          Sound.ok ? null : h('p', { class: 'small muted' }, 'この環境では音声を再生できません。スクリプトを読んで質問に答えてください。'), h('div', { class: 'row' }, reveal), ls),
        qbox);
      if (!Sound.ok) ls.classList.remove('hide-en');
    } else if (tab === 'script') {
      const ls = linesEl(); const pb = h('button', { class: 'play-big', 'aria-label': '再生', onclick: () => playAll(pb, ls) }, icon('play'));
      const tj = h('button', { class: 'chip', 'aria-pressed': 'true', onclick: () => { const off = ls.classList.toggle('hide-ja'); tj.setAttribute('aria-pressed', String(!off)); } }, '和訳');
      body.replaceChildren(h('div', { class: 'card stack' }, h('div', { class: 'player' }, h('span', { class: 'tts-only' }, pb), h('div', { class: 'grow stack-s' }, h('span', { class: 'tts-only' }, speedChips()), h('div', { class: 'row' }, tj))), ls),
        h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, 'この会話で覚えたい表現'), it.phrases.map(ph => h('div', { class: 'exline' }, h('div', null, h('div', { class: 'en' }, ph.en), h('div', { class: 'ja' }, ph.ja), ph.nt ? h('div', { class: 'small' }, ph.nt) : null), spk(ph.en, { small: true })))));
    } else if (tab === 'dict') {
      let i = 0; const box = h('div', { class: 'card stack' });
      const step = () => {
        const l = it.lines[i]; const ta = h('textarea', { class: 'field', id: 'dict-in', rows: '2', spellcheck: 'false', autocapitalize: 'off', placeholder: '聞こえたとおりに入力', 'aria-label': '聞こえた英文' }); const out = h('div');
        const check = h('button', { class: 'btn primary', onclick: () => { const d = diffView(l.en, ta.value); out.replaceChildren(h('div', { class: 'stack-s' }, h('div', { class: 'small muted' }, '正しい文 (赤い語が聞き取れなかった所) ・ 一致 ' + Math.round(d.score * 100) + '%'), d.el, h('div', { class: 'small muted' }, l.ja))); if (!check._x) { check._x = 1; Store.addXp(2); if (d.score < 0.8) { Miss.addKey('D|' + id + '|' + i); out.append(h('div', { class: 'small muted' }, 'この文は「苦手のやり直し」に入れました。明日もう一度聞きましょう。')); } Store.saveP(); } } }, '答え合わせ');
        box.replaceChildren(h('div', { class: 'row between' }, h('h2', { class: 'h-sec' }, '書き取り', h('span', { class: 'small muted num' }, (i + 1) + ' / ' + it.lines.length)), h('div', { class: 'row' }, h('button', { class: 'btn small ghost', disabled: i === 0, onclick: () => { i--; step(); } }, '前へ'), h('button', { class: 'btn small ghost', disabled: i === it.lines.length - 1, onclick: () => { i++; step(); } }, '次へ'))),
          h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => Sound.lines([say(i)], { rate: speed }) }, icon('speaker'), '聞く'), h('button', { class: 'btn ghost', onclick: () => Sound.lines([say(i)], { rate: 0.75 }) }, 'ゆっくり聞く')), ta, h('div', { class: 'row' }, check), out);
      };
      body.replaceChildren(Sound.ok ? box : h('div', { class: 'card empty' }, 'この環境では音声を再生できないため、書き取りは使えません。')); step();
    } else {
      body.replaceChildren(h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, 'シャドーイング'),
        h('p', { class: 'small muted' }, 'お手本を聞いて、同じリズムと抑揚で声に出します。', h('span', { class: 'mic-only' }, 'マイクを押して読むと、どこまで伝わったかを確かめられます。'), h('span', { class: 'rec-only' }, '赤い丸で自分の声を録音し、お手本と聞き比べられます。')),
        h('div', { class: 'lines' }, it.lines.map((l, i) => { const out = h('div'); return h('div', { class: 'line ' + (l.sp === 'B' ? 'b' : 'a') }, h('span', { class: 'who' }, l.sp), h('div', null, h('div', { class: 'en' }, l.en), h('div', { class: 'ja' }, l.ja), out),
          h('div', { class: 'row', style: { flexWrap: 'nowrap', gap: '6px' } }, h('button', { class: 'icon-btn s tts-only', 'aria-label': 'お手本を聞く', onclick: () => Sound.lines([say(i)], { rate: speed }) }, icon('speaker')), micBtn(t => { const d = diffView(l.en, t); out.replaceChildren(h('div', { class: 'small muted' }, '伝わった割合 ' + Math.round(d.score * 100) + '%'), d.el); Store.addXp(1); }, null, 'icon-btn s'), recBtn())); }))));
    }
  }
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead(it.title, null, 'listen'), h('div', { class: 'row' }, h('span', { class: 'lv' }, it.lv), h('span', { class: 'en muted' }, it.titleEn)), h('p', null, it.scene), tabs, body));
  draw();
};
/* リスニングとリーディングで共通の一覧 */
function listView(root, title, sub, items, kind, route, desc, memo) {
  let lv = Views[memo] || P().level; if (!items.some(x => x.lv === lv)) lv = (items[0] || {}).lv;
  const list = h('div', { class: 'list' }), chips = h('div', { class: 'chips' });
  const draw = () => {
    Views[memo] = lv;
    chips.replaceChildren(...levelChips(lv, L => { lv = L; draw(); }).childNodes);
    const xs = items.filter(x => x.lv === lv);
    const row = (x, n) => h('button', { class: 'item', onclick: () => App.go(route + '-' + x.id) }, h('span', { class: 'item-n' }, n), h('span', null, h('div', { class: 'item-t' }, x.titleJa || x.title), h('div', { class: 'item-d' }, desc(x))), isDone(kind, x.id) ? doneMark(P()[kind][x.id].s) : icon('right'));
    list.replaceChildren(...(xs.length ? xs.map((x, i) => row(x, i + 1)) : [h('div', { class: 'empty' }, 'このレベルの教材はありません。')]));
    const mine = Gen.list(kind).filter(x => x.lv === lv);
    genList.replaceChildren(mine.length ? h('div', { class: 'eyebrow' }, 'AI が作った教材') : null, mine.map(x => row(x, 'AI')));
    genLv.textContent = lv;
  };
  const genList = h('div', { class: 'list' }), genLv = h('b', { class: 'en' }), genMsg = h('div', { class: 'small muted' });
  const topic = h('input', { class: 'field jp', id: 'gen-topic-' + kind, type: 'text', maxlength: '60', placeholder: '題材 (空欄ならおまかせ)。例: 宇宙、コーヒー、転職', 'aria-label': '題材' });
  const make = h('button', { class: 'btn primary' }, '作ってもらう');
  make.onclick = async () => {
    make.disabled = true; genMsg.replaceChildren(h('span', { class: 'spinner' }), ' 作っています。30 秒ほどかかります…');
    try { const it = await Gen.make(kind, lv, topic.value.trim()); if (make.isConnected) App.go(route + '-' + it.id); else { toast('教材ができました。一覧から開けます'); if (App.route === route) App.render(); } }
    catch (e) { genMsg.textContent = e && e.code ? AI.err(e) : 'うまく作れませんでした。もう一度押してください。'; make.disabled = false; }
  };
  const gen = h('div', { class: 'ai-only' }, h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, '新しい教材を AI に作ってもらう'), h('p', { class: 'small muted' }, 'いま選んでいるレベル (', genLv, ') に合わせて、好きな題材でその場で作ります。上の教材を全部終えても、練習を続けられます。'), topic, h('div', { class: 'row' }, make), genMsg));
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead(title, sub), chips, list, genList, gen, kind === 'rd' ? myTextCard() : null)); draw();
}

/* 自分で用意した英文 (記事、メール、歌詞など) を読む。端末の中にだけ置く */
function myText() {
  const t = (readLS('mytext') || '').trim(); if (!t) return null;
  return { id: 'my', lv: P().level, title: '自分の英文', titleJa: null, genre: '', paras: t.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean).map(en => ({ en, ja: '' })), gloss: [], qs: [] };
}
function myTextCard() {
  const ta = h('textarea', { class: 'field', id: 'my-text', rows: '4', maxlength: '12000', placeholder: '読みたい英文を貼り付ける (ニュース、メール、歌詞など)', 'aria-label': '読みたい英文', style: { fontSize: '1rem' } }); ta.value = readLS('mytext') || '';
  return h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, '自分の英文を読む'), h('p', { class: 'small muted' }, '仕事のメールや好きな記事を貼ると、教材と同じように単語を押して調べながら読めます。貼った文はこの端末の中にだけ残ります。'), ta,
    h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => { const v = ta.value.trim(); if (v.length < 20) { toast('英文を貼り付けてから押してください'); return; } writeLS('mytext', v); App.go('read-my'); } }, '読む')));
}

/* ---------- リーディング ---------- */
Views.read = async function (root, id) {
  if (!id) return listView(root, 'リーディング', 'わからない単語は押すと意味が出ます。和訳は読み終えてから確かめましょう。', App.idx.reading, 'rd', 'read', x => [x.titleJa ? x.title : '', x.genre, '約 ' + x.wc + ' 語'].filter(Boolean).join(' ・ '), '_rlv');
  loading(root);
  let it; try { it = id === 'my' ? myText() : id.startsWith('ai-') ? Gen.find('rd', id) : (await Data.reading()).find(x => x.id === id); } catch (e) { return loadFail(root); }
  if (!it) return location.replace('#read');
  const own = id === 'my';
  const t0 = Date.now(), wc = it.paras.reduce((a, p) => a + p.en.split(/\s+/).length, 0);
  const paras = h('div', { class: 'stack hide-ja', style: { gap: '18px' } }, it.paras.map(p => {
    const en = h('div', { class: 'en', style: { whiteSpace: 'pre-line' } });
    p.en.split(/([A-Za-z][A-Za-z'’-]*)/).forEach((tok, i) => { if (i % 2) en.append(h('span', { class: 'w', onclick: () => lookupSheet(tok, p.en) }, tok)); else if (tok) en.append(tok); });
    return h('div', { class: 'para' }, h('div', { class: 'row', style: { flexWrap: 'nowrap', alignItems: 'flex-start' } }, h('div', { class: 'grow' }, en), spk(p.en.replace(/\n/g, ' ').slice(0, 1900), { small: true })), own ? h('button', { class: 'btn ghost small ai-only', style: { alignSelf: 'flex-start', marginTop: '6px' }, onclick: () => AI.explain('英文:\n' + p.en.slice(0, 1500), 'この英文を自然な日本語に訳し、難しい表現があれば 2〜3 個だけ短く説明してください。') }, icon('bulb'), '訳と解説を AI 先生に聞く') : h('div', { class: 'ja', style: { whiteSpace: 'pre-line' } }, p.ja));
  }));
  const tj = h('button', { class: 'chip', 'aria-pressed': 'false', onclick: () => { const off = paras.classList.toggle('hide-ja'); tj.setAttribute('aria-pressed', String(!off)); } }, '和訳を表示');
  const qbox = h('div');
  const startQ = () => {
    const min = (Date.now() - t0) / 60000, wpm = Math.round(wc / Math.max(min, 0.05));
    runDrills(qbox, it.qs.map((q, i) => Object.assign({ t: 'mc', _i: i }, q)), {
      onAnswer: (d, ok) => { if (!ok) Miss.addKey('R|' + id + '|' + d._i); },
      onDone: (pct, right, total, stage) => { Store.mark('rd', id, pct); Store.addXp(15); Store.saveP(); resultBox(stage, pct, right, total, { passMsg: '+15 XP ・ 読む速さ 約 ' + Math.min(wpm, 999) + ' 語/分 (ネイティブは 200〜250 語/分)', failMsg: '+15 XP。和訳を表示して、読み違えた所を確かめましょう。', buttons: [h('button', { class: 'btn primary', onclick: () => App.go('home') }, 'ホームへ')] }); }
    });
  };
  if (own) qbox.append(h('button', { class: 'btn primary wide', onclick: () => { const min = (Date.now() - t0) / 60000; Store.addXp(10); Store.saveP(); toast('読了 +10 XP ・ 約 ' + Math.min(Math.round(wc / Math.max(min, 0.05)), 999) + ' 語/分'); App.go('read'); } }, '読み終えた'));
  else qbox.append(h('button', { class: 'btn primary wide', onclick: startQ }, '読み終えた。質問に答える (' + it.qs.length + ' 問)'));
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead(it.title, it.titleJa, 'read'),
    own ? h('p', { class: 'small muted' }, wc + ' 語 ・ わからない語は押すと意味が出ます。単語帳にない語は AI に調べてもらえます。') : h('div', { class: 'row' }, h('span', { class: 'lv' }, it.lv), h('span', { class: 'small muted' }, it.genre + ' ・ ' + wc + ' 語'), tj),
    h('div', { class: 'card' }, paras),
    own ? null : h('div', { class: 'card stack-s' }, h('h2', { class: 'h-sec' }, '語句'), h('dl', { class: 'gloss' }, it.gloss.map(g => [h('dt', null, g.w), h('dd', null, g.ja)]))),
    qbox));
};
/* 単語帳にない語を AI に調べてもらい、自分の単語として復習に入れる */
function addWordBox(raw, sentence) {
  const box = h('div', { class: 'stack ai-only' }), go = h('button', { class: 'btn primary' }, icon('search'), 'AI に調べてもらう');
  go.onclick = async () => {
    go.disabled = true; const msg = h('div', { class: 'small muted' }, h('span', { class: 'spinner' }), ' 調べています…'); box.append(msg);
    try {
      const w = await Mine.ask(raw, sentence), have = await Data.lookup(w.w);
      if (have) { box.replaceChildren(wordCard(have), h('div', { class: 'small muted' }, '単語帳にある語でした。')); return; }
      const add = h('button', { class: 'btn primary', onclick: () => { Mine.add(w); toast('「' + w.w + '」を復習リストに追加しました'); add.replaceWith(h('span', { class: 'small muted' }, '追加しました。今日の復習に出ます。')); } }, '自分の単語として復習に入れる');
      box.replaceChildren(wordCard(w), h('div', { class: 'row' }, add), h('div', { class: 'small muted' }, 'AI が作った説明です。大事な場面で使う前に、辞書でも確かめてください。'));
    } catch (e) { msg.textContent = e && e.code ? AI.err(e) : 'うまく調べられませんでした。つづりを確かめて、もう一度押してください。'; go.disabled = false; }
  };
  box.append(h('div', { class: 'row' }, go)); return box;
}
async function lookupSheet(tok, sentence) {
  const out = h('div', { class: 'stack' }, h('div', { class: 'row' }, h('span', { class: 'headword', style: { fontSize: '1.8rem' } }, tok), spk(tok, { small: true }), h('span', { class: 'spinner' })));
  Sheet.open(out);
  let w = null; try { w = await Data.lookup(tok); } catch (e) {}
  if (!Sheet.isOpen) return;
  const ask = h('button', { class: 'btn ghost small ai-only', onclick: () => AI.explain('文: ' + sentence, 'この文の中の「' + tok + '」の意味と使い方を教えてください。') }, icon('bulb'), 'この文での意味を AI 先生に聞く');
  if (w) { const c = SRS.card(w); out.replaceChildren(wordCard(w), h('div', { class: 'row' }, c ? h('span', { class: 'small muted' }, '学習中の単語です') : h('button', { class: 'btn small', onclick: () => { Store.srs[w.lv][w.w] = [today(), 0, 2.5, 0, 0, Date.now()]; Store.save('srs-' + w.lv); toast('復習リストに追加しました'); Sheet.close(); } }, '復習リストに追加する'), ask)); }
  else out.replaceChildren(h('div', { class: 'row' }, h('span', { class: 'headword', style: { fontSize: '1.8rem' } }, tok), spk(tok, { small: true })), h('p', { class: 'small muted' }, 'この語はアプリの単語帳にありません。', h('span', { class: 'no-ai' }, '下の「語句」か和訳で確かめてください。')), addWordBox(tok, sentence), ask);
}

/* ---------- 発音 ---------- */
Views.sound = async function (root, id) {
  if (!id) {
    root.replaceChildren(h('div', { class: 'wrap' }, pageHead('発音', '日本語にない音と、英語らしいリズム。聞き分けられる音は、言い分けられるようになります。'),
      h('div', { class: 'list' }, App.idx.pron.map((x, i) => h('button', { class: 'item', onclick: () => App.go('sound-' + x.id) }, h('span', { class: 'item-n' }, i + 1), h('span', null, h('div', { class: 'item-t' }, x.title), h('div', { class: 'item-d' }, x.goal)), isDone('pr', x.id) ? doneMark(x.pairs ? P().pr[x.id].s : null) : icon('right'))))));
    return;
  }
  loading(root);
  let it; try { it = (await Data.pron()).find(x => x.id === id); } catch (e) { return loadFail(root); }
  if (!it) return location.replace('#sound');
  const complete = s => { Store.mark('pr', id, s); Store.addXp(15); Store.saveP(); };
  const quizBox = h('div');
  const quiz = () => {
    let n = 0, right = 0; const N = 10;
    const round = () => {
      if (n >= N) { const pct = Math.round(right / N * 100); complete(pct); return resultBox(quizBox, pct, right, N, { passMsg: '+15 XP。耳が音の違いをつかんでいます。', failMsg: '+15 XP。上のペアを何度か聞き比べてから、もう一度挑戦しましょう。', buttons: [h('button', { class: 'btn', onclick: quiz }, 'もう一度'), h('button', { class: 'btn primary', onclick: () => App.go('sound') }, '一覧へ')] }); }
      const pi = Math.floor(Math.random() * it.pairs.length), pr = it.pairs[pi], ans = Math.random() < 0.5 ? 'a' : 'b';
      const play = () => Sound.say(pr[ans]);
      const btns = ['a', 'b'].map(k => h('button', { class: 'choice', style: { gridTemplateColumns: 'minmax(0,1fr)', textAlign: 'center' }, onclick: () => { const ok = k === ans; if (ok) right++; else Miss.addKey('P|' + id + '|' + pi); btns.forEach((b, j) => { b.disabled = true; if (['a', 'b'][j] === ans) b.classList.add('ok'); else if (!ok) b.classList.add('ng'); }); n++; setTimeout(() => { if (quizBox.isConnected) round(); }, ok ? 600 : 1500); } }, h('span', { class: 'en', style: { fontSize: '1.4rem' } }, pr[k]), h('div', { class: 'ipa' }, pr['i' + k])));
      quizBox.replaceChildren(h('div', { class: 'card stack' }, h('div', { class: 'row between' }, h('h2', { class: 'h-sec' }, 'どちらに聞こえますか?'), h('span', { class: 'small muted num' }, (n + 1) + ' / ' + N)),
        h('div', { class: 'row', style: { justifyContent: 'center' } }, h('button', { class: 'play-big', 'aria-label': 'もう一度聞く', onclick: play }, icon('speaker'))), h('div', { class: 'grid2' }, btns)));
      play();
    };
    round();
  };
  const hasPairs = it.pairs && it.pairs.length > 0;
  /* 言い分けテスト: 片方の語を言ってもらい、音声認識がどちらに聞き取ったかを見る */
  const sayBox = h('div', { class: 'card stack mic-only' });
  const sayTest = () => {
    const items = shuffle(it.pairs.flatMap((pr, pi) => [{ w: pr.a, o: pr.b, ipa: pr.ia, pi }, { w: pr.b, o: pr.a, ipa: pr.ib, pi }])).slice(0, 8); let n = 0, right = 0;
    const round = () => {
      if (n >= items.length) { sayBox.replaceChildren(h('h2', null, '言い分けテスト'), h('p', null, items.length + ' 語中 ', h('b', { class: 'num' }, right), ' 語が、ねらった語として聞き取られました。'), h('p', { class: 'small muted' }, '音声認識は前後の文脈なしの 1 語を聞き間違えることもあります。結果は目安として、聞き取られなかった語をお手本と聞き比べてください。'), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: sayTest }, 'もう一度'))); return; }
      const x = items[n], out = h('div', { class: 'small' }), nx = h('button', { class: 'btn small', onclick: () => { n++; round(); } }, '次の語へ');
      const mic = micBtn(t => {
        const said = canon(t).split(' '), hit = said.includes(canon(x.w)), other = said.includes(canon(x.o));
        if (hit && !mic._done) right++; else if (!hit && !mic._done && other) { Miss.addKey('P|' + id + '|' + x.pi); Store.saveP(); } mic._done = true;
        out.replaceChildren(hit ? h('span', { style: { color: 'var(--ok)', fontWeight: 700 } }, '○ 「' + x.w + '」と聞き取られました') : h('span', { style: { color: 'var(--ng)', fontWeight: 700 } }, other ? '「' + x.o + '」に聞こえました。お手本と聞き比べて、もう一度どうぞ' : '「' + t + '」と聞き取られました。もう一度どうぞ'));
      });
      sayBox.replaceChildren(h('div', { class: 'row between' }, h('h2', null, '言い分けテスト'), h('span', { class: 'small muted num' }, (n + 1) + ' / ' + items.length)), h('p', { class: 'small muted' }, 'マイクを押して、この語をはっきり言ってください。'),
        h('div', { class: 'row', style: { justifyContent: 'center' } }, h('span', { class: 'headword', style: { fontSize: '2.2rem' } }, x.w), h('span', { class: 'ipa' }, x.ipa), spk(x.w, { small: true })), h('div', { class: 'row', style: { justifyContent: 'center' } }, mic, nx), out);
    };
    round();
  };
  if (hasPairs) sayBox.append(h('h2', null, '言い分けテスト'), h('p', { class: 'small muted' }, 'ペアの片方を声に出し、ねらった語として聞き取ってもらえるかを確かめます。'), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: sayTest }, '始める (8 語)')));
  quizBox.append(hasPairs ? h('button', { class: 'btn primary wide tts-only', onclick: quiz }, '聞き分けクイズ (10 問)') : null,
    hasPairs ? null : h('button', { class: 'btn primary wide', onclick: () => { complete(100); toast('完了にしました +15 XP'); App.go('sound'); } }, '練習した。完了にする'));
  const speakLine = (en, ja) => { const out = h('div'); return h('div', { class: 'exline' }, h('div', null, h('div', { class: 'en' }, en), h('div', { class: 'ja' }, ja), out), h('div', { class: 'row', style: { flexWrap: 'nowrap', gap: '6px' } }, spk(en, { small: true }), micBtn(t => { const d = diffView(en, t); out.replaceChildren(h('div', { class: 'small muted' }, '伝わった割合 ' + Math.round(d.score * 100) + '%'), d.el); }, null, 'icon-btn s'))); };
  root.replaceChildren(h('div', { class: 'wrap lesson' }, pageHead(it.title, it.goal, 'sound'), h('p', { class: 'body' }, it.intro),
    it.how.map(x => h('div', { class: 'card stack-s' }, h('h2', null, x.h), h('p', { class: 'body' }, x.body))),
    it.tip ? h('div', { class: 'note' }, it.tip) : null,
    hasPairs ? h('div', { class: 'stack' }, h('h2', { class: 'h-sec' }, '聞き比べる', h('span', { class: 'small muted' }, '押すと音が出ます')), h('div', { class: 'pairs' }, it.pairs.map(pr => h('div', { class: 'pair' }, ['a', 'b'].map(k => h('button', { onclick: () => Sound.say(pr[k]) }, h('span', { class: 'en' }, pr[k]), h('span', { class: 'ipa' }, pr['i' + k]))), h('small', null, pr.ja))))) : null,
    quizBox, hasPairs ? sayBox : null,
    it.words && it.words.length ? h('div', { class: 'card stack' }, h('h2', null, '単語で練習'), h('div', { class: 'wlist' }, it.words.map(w => h('button', { class: 'wrow', onclick: () => Sound.say(w.w) }, h('span', { class: 'en' }, w.w), h('span', { class: 'ja' }, h('span', { class: 'ipa' }, w.ipa), ' ', w.ja), icon('speaker', 'muted'))))) : null,
    it.sents && it.sents.length ? h('div', { class: 'card stack' }, h('h2', null, '文で練習'), h('p', { class: 'small muted mic-only' }, 'マイクを押して読むと、聞き取ってもらえたかを確かめられます。'), h('div', { class: 'exlist' }, it.sents.map(s => speakLine(s.en, s.ja)))) : null));
  root.querySelectorAll('.wrow svg').forEach(s => { s.style.width = '18px'; s.style.height = '18px'; });
};

/* ---------- スキル (スマホ用のまとめ) ---------- */
Views.skills = function (root) {
  const I = App.idx, n = (key, kind) => I[key].filter(x => isDone(kind, x.id)).length + ' / ' + I[key].length;
  const tile = (ic, title, desc, prog, route) => h('button', { class: 'card tile', onclick: () => App.go(route) }, icTile(ic, route, true), h('b', null, title), h('span', { class: 'small muted' }, desc), h('span', { class: 'small num' }, prog));
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead('スキル', '聞く・読む・発音・話す。4 つの技能を別々に鍛えます。'),
    h('div', { class: 'grid2' },
      tile('ear', 'リスニング', '会話、ニュース、講義を聞き取る', n('listening', 'l') + ' 本', 'listen'),
      tile('book', 'リーディング', '日記から評論まで読む', n('reading', 'rd') + ' 本', 'read'),
      tile('wave', '発音', '音の聞き分けとリズム', n('pron', 'pr') + ' レッスン', 'sound'),
      tile('chat', '話す・書く', '瞬間英作文、役になって話す、英作文', '今日 ' + (P().today.sp || 0) + ' 回', 'speak'))));
};

/* ---------- 記録と設定 ---------- */
Views.stats = function (root) {
  const p = P(), I = App.idx, t = today();
  const start = t - 7 * 15 - new Date(t * 864e5).getUTCDay();
  const cells = []; for (let d = start; d <= t; d++) { const x = (p.days[d] && p.days[d].x) || 0; cells.push(h('i', { class: x >= 80 ? 'l3' : x >= 30 ? 'l2' : x > 0 ? 'l1' : '', title: dayLabel(d) + ' ' + x + ' XP' })); }
  const row = (label, a, b) => h('div', { class: 'kv' }, h('span', { class: 'en' }, label), h('div', { class: 'bar' }, h('i', { style: { width: (b ? a / b * 100 : 0) + '%' } })), h('span', { class: 'num small' }, a + ' / ' + b));
  const sel = (id, opts, cur, on) => { const s = h('select', { class: 'field', id }, opts.map(([v, tx]) => h('option', { value: v, selected: String(v) === String(cur) }, tx))); s.onchange = () => { on(s.value); Store.saveP(); toast('保存しました'); if (id === 'set-level') { const m = document.getElementById('main'), y = m.scrollTop; App.render(); m.style.scrollBehavior = 'auto'; m.scrollTop = y; m.style.scrollBehavior = ''; const n = document.getElementById(id); if (n) n.focus({ preventScroll: true }); } }; return s; };
  const confirmBox = h('div');
  root.replaceChildren(h('div', { class: 'wrap' }, pageHead('記録'),
    h('div', { class: 'stats3' }, h('div', { class: 'card flat stat k-listen' }, h('b', null, Store.streak()), h('span', null, '日連続')), h('div', { class: 'card flat stat k-grammar' }, h('b', null, Object.keys(p.days).filter(d => p.days[d].x).length), h('span', null, '学習日数')), h('div', { class: 'card flat stat k-read' }, h('b', null, p.xp), h('span', null, 'XP'))),
    h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, 'この 16 週間'), h('div', { class: 'heat' }, cells)),
    h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, '単語・表現'), LEVELS.map(L => row(L, SRS.counts(L).seen, I.words[L]))),
    h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, '文法'), LEVELS.map(L => { const xs = I.grammar.filter(x => x.lv === L); return row(L, xs.filter(x => isDone('g', x.id)).length, xs.length); })),
    h('div', { class: 'card stack' }, h('h2', { class: 'h-sec' }, 'スキル'), row('聞く', I.listening.filter(x => isDone('l', x.id)).length, I.listening.length), row('読む', I.reading.filter(x => isDone('rd', x.id)).length, I.reading.length), row('発音', I.pron.filter(x => isDone('pr', x.id)).length, I.pron.length)),
    h('div', { class: 'card' }, h('h2', { class: 'h-sec' }, '設定'),
      h('div', { class: 'set-row' }, h('label', { for: 'set-level' }, 'いまのレベル'), sel('set-level', LEVELS.map(L => [L, L + ' ' + LEVEL_INFO[L].name]), p.level, v => { p.level = v; p.onboarded = true; })),
      h('div', { class: 'set-row' }, h('label', { for: 'set-new' }, '1 日に覚える新しい単語'), sel('set-new', [[5, '5 語 (約 5 分)'], [10, '10 語 (約 10 分)'], [15, '15 語'], [20, '20 語'], [30, '30 語']], p.newPerDay, v => { p.newPerDay = +v; })),
      h('div', { class: 'set-row' }, h('label', { for: 'set-rate' }, '音声の速さ'), sel('set-rate', [[0.8, 'ゆっくり'], [0.9, 'やや ゆっくり'], [1, 'ふつう'], [1.15, '速い']], p.rate, v => { p.rate = +v; })),
      h('div', { class: 'set-row' }, h('label', { for: 'set-accent' }, '音声のアクセント'), sel('set-accent', [['us', 'アメリカ英語'], ['uk', 'イギリス英語']], p.accent || 'us', v => { p.accent = v; })),
      h('div', { class: 'set-row' }, h('label', { for: 'set-font' }, '文字の大きさ'), sel('set-font', [['m', 'ふつう'], ['l', '大きい'], ['xl', 'とても大きい']], p.font || 'm', v => { p.font = v; Store.applyFont(); })),
      h('div', { class: 'set-row' }, h('label', { for: 'set-auto' }, '単語カードで音声を自動再生'), sel('set-auto', [[1, 'する'], [0, 'しない']], p.autoplay ? 1 : 0, v => { p.autoplay = v === '1'; })),
      h('div', { class: 'set-row' }, h('span', null, '使い方と道しるべ'), h('button', { class: 'btn small', onclick: () => App.go('guide') }, '読む')),
      h('div', { class: 'set-row' }, h('span', null, '修了テスト', h('div', { class: 'small muted' }, p.exam[p.level] ? p.level + ' の最高点 ' + p.exam[p.level].s + '%' : 'いまのレベルが身についたかを確かめます。')), h('button', { class: 'btn small', onclick: () => App.go('exam') }, p.level + ' のテストを受ける')),
      h('div', { class: 'set-row' }, h('span', null, 'レベル診断'), h('button', { class: 'btn small', onclick: () => App.go('placement') }, '診断を受け直す')),
      h('div', { class: 'set-row' }, h('span', null, '学習の記録', h('div', { class: 'small muted' }, Cloud.on ? 'Claude のアカウントに保存しています。別の端末でも続きから学べます。' : 'いまはこのブラウザの中にだけ保存しています。')),
        h('button', { class: 'btn small ghost', onclick: () => confirmBox.replaceChildren(h('div', { class: 'fb ng' }, h('div', { class: 'fb-h' }, 'すべての記録を消しますか?'), h('div', { class: 'small' }, '単語の学習状況、完了したレッスン、連続日数が消え、元に戻せません。'), h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => { Store.reset(); toast('記録を消しました'); App.go('home'); } }, '消す'), h('button', { class: 'btn small ghost', onclick: () => confirmBox.replaceChildren() }, 'やめる')))) }, '記録を消す')),
      confirmBox)));
};
