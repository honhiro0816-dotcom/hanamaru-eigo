'use strict';
/* 学習エンジン: 間隔反復 (SRS)、単語セッション、ドリル */

const SRS = {
  card(w) { return Store.srs[w.lv][w.w]; },
  status(w) { const c = this.card(w); return !c ? 0 : c[1] >= 21 ? 2 : 1; },
  /* card = [次回の日, 間隔(日), やさしさ係数, 連続正解, 忘れた回数, 最終学習時刻] */
  next(c, g) {
    let [due, iv, ease, reps, laps] = c || [0, 0, 2.5, 0, 0];
    const t = today();
    if (g === 0) { reps = 0; iv = 0; laps++; ease = Math.max(1.3, ease - 0.2); due = t; }
    else {
      if (g === 1) { iv = reps === 0 ? 1 : Math.max(iv + 1, Math.round(iv * 1.2)); ease = Math.max(1.3, ease - 0.15); }
      else if (g === 2) iv = reps === 0 ? 1 : reps === 1 ? Math.max(3, iv + 2) : Math.max(iv + 1, Math.round(iv * ease));
      else { iv = reps === 0 ? 4 : Math.max(iv + 2, Math.round(Math.max(iv, 1) * ease * 1.3)); ease += 0.15; }
      if (iv > 3) iv = Math.round(iv * (0.95 + Math.random() * 0.1));
      iv = Math.min(iv, 365); reps++; due = t + iv;
    }
    return [due, iv, Math.round(ease * 100) / 100, reps, laps, Date.now()];
  },
  grade(w, g) { Store.srs[w.lv][w.w] = this.next(this.card(w), g); Store.save('srs-' + w.lv); },
  ivLabel(c, g) { if (g === 0) return 'すぐ'; const d = this.next(c, g)[1]; return d >= 60 ? Math.round(d / 30) + 'か月後' : d >= 14 ? Math.round(d / 7) + '週間後' : d + '日後'; },
  dueCount() { const t = today(); let n = 0; for (const l of LEVELS) for (const w in Store.srs[l]) if (Store.srs[l][w][0] <= t) n++; return n; },
  counts(lv) { let learning = 0, mastered = 0; const m = Store.srs[lv]; for (const w in m) { if (m[w][1] >= 21) mastered++; else learning++; } return { learning, mastered, seen: learning + mastered }; },
  totalSeen() { return LEVELS.reduce((a, l) => a + Object.keys(Store.srs[l]).length, 0); },
  async dueWords(limit) {
    const t = today(), out = [];
    for (const lv of LEVELS) {
      const m = Store.srs[lv]; const keys = Object.keys(m).filter(w => m[w][0] <= t);
      if (!keys.length) continue;
      await Data.words(lv);
      for (const k of keys) { const w = Data.wmap[lv].get(k); if (w) out.push(w); }
    }
    out.sort((a, b) => this.card(a)[0] - this.card(b)[0]);
    return out.slice(0, limit || 60);
  },
  async newWords(lv, n) {
    if (n <= 0) return [];
    const list = await Data.words(lv), m = Store.srs[lv];
    // よく使う語 (f が小さい語) から先に出す。同じ優先度の中では順番をばらす
    return list.filter(w => !m[w.w]).sort((a, b) => ((a.f || 3) - (b.f || 3)) || (hash(a.w) - hash(b.w))).slice(0, n);
  }
};

/* 例文の中の見出し語を空欄にする。見つからなければ null */
function clozeOf(w) {
  const ex = w.ex, head = w.w.toLowerCase();
  if (/\s/.test(head) || /\.\.\./.test(head)) {
    const i = ex.toLowerCase().indexOf(head);
    if (i < 0 || head.length > 30) return null;
    return { before: ex.slice(0, i), answer: ex.slice(i, i + head.length), after: ex.slice(i + head.length) };
  }
  const stem = head.length <= 3 ? head : head.replace(/(e|y)$/, '');
  const re = /[A-Za-z][A-Za-z'-]*/g; let m;
  while ((m = re.exec(ex))) {
    const tok = m[0].toLowerCase();
    const hit = head.length <= 3 ? (tok === head || tok === head + 's') : (tok.startsWith(stem) && tok.length - head.length <= 4);
    if (hit) return { before: ex.slice(0, m.index), answer: m[0], after: ex.slice(m.index + m[0].length) };
  }
  return null;
}

function wordCard(w, o = {}) {
  const long = w.w.length > 16;
  const c = h('div', { class: 'card wordcard' },
    h('div', { class: 'row', style: { justifyContent: 'center' } }, h('span', { class: 'lv' }, w.lv), h('span', { class: 'pos' }, POS[w.pos] || w.pos), w.tp ? h('span', { class: 'small muted' }, w.tp) : null),
    h('div', { class: 'headword' + (long ? ' long' : '') }, w.w),
    h('div', { class: 'row', style: { justifyContent: 'center' } }, w.ipa ? h('span', { class: 'ipa' }, w.ipa) : null, spk(w.w, { small: true })),
    o.hideBack ? null : [
      h('div', { class: 'meaning' }, w.ja),
      h('div', { class: 'exbox' },
        h('div', { class: 'row', style: { alignItems: 'flex-start', flexWrap: 'nowrap' } }, h('div', { class: 'ex-en grow' }, w.ex), spk(w.ex, { small: true })),
        h('div', { class: 'ex-ja' }, w.exja)),
      w.nt ? h('div', { class: 'note' }, w.nt) : null
    ]);
  return c;
}

function doneBox(title, lines, buttons) {
  return h('div', { class: 'card done-box' }, hanamaru(true), h('h2', { class: 'h-page' }, title), lines, h('div', { class: 'row', style: { justifyContent: 'center', marginTop: '8px' } }, buttons));
}

/* ---------- 単語セッション ---------- */
async function vocabSession(root, opt) {
  root.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spinner' })));
  let reviews, news, pool;
  try {
    reviews = opt.noReview ? [] : await SRS.dueWords(60);
    news = await SRS.newWords(opt.lv, opt.newCount);
    pool = await Data.words(opt.lv);
  } catch (e) { if (root.isConnected) root.replaceChildren(h('div', { class: 'card empty' }, '単語データを読み込めませんでした。通信を確認して、もう一度開いてください。')); return; }
  if (!root.isConnected) return; // 読み込み中に別の画面へ移った
  const q = reviews.map(w => ({ w, k: 'rev' }));
  for (let i = 0; i < news.length; i += 4) {
    const g = news.slice(i, i + 4);
    g.forEach(w => q.push({ w, k: 'intro' }));
    shuffle(g).forEach(w => q.push({ w, k: 'quiz' }));
  }
  if (!q.length) {
    root.replaceChildren(h('div', { class: 'session' }, doneBox('今日の単語は完了です', h('p', { class: 'muted' }, '復習する単語も、今日の新しい単語も残っていません。'), [
      h('button', { class: 'btn', onclick: () => vocabSession(root, Object.assign({}, opt, { newCount: 5, noReview: true })) }, '新しい単語をあと 5 語'),
      h('button', { class: 'btn primary', onclick: opt.onExit }, '戻る')])));
    return;
  }
  const total = q.length; let pos = 0, nNew = 0, nRev = 0, nMiss = 0, xp = 0;
  const skipped = new Set();
  const bar = h('i'), count = h('span', { class: 'small muted num' });
  const stage = h('div', { class: 'stack' });
  root.replaceChildren(h('div', { class: 'session' },
    h('div', { class: 's-top' }, h('button', { class: 'icon-btn s', 'aria-label': '学習をやめる', onclick: () => { Sound.stop(); App.keys = null; opt.onExit(); } }, icon('x')), h('div', { class: 'bar red' }, bar), count), stage));
  const requeue = (item, gap) => q.splice(Math.min(q.length, pos + gap), 0, item);
  const auto = t => { if (Store.p.autoplay && Sound.ok) Sound.say(t); };

  function next() { if (!stage.isConnected) return; pos++; show(); }
  function finish() {
    App.keys = null; Sound.stop(); Store.saveP();
    stage.replaceChildren(doneBox('おつかれさまでした', [
      h('p', null, '復習 ', h('b', { class: 'num' }, nRev), ' 語 ・ 新しく覚えた単語 ', h('b', { class: 'num' }, nNew), ' 語'),
      h('p', { class: 'muted small' }, nMiss ? '思い出せなかった単語は、明日また出題します。' : '全部思い出せました。この調子です。'),
      h('p', { class: 'small' }, '+', h('b', { class: 'num' }, xp), ' XP')
    ], [h('button', { class: 'btn', onclick: () => vocabSession(root, Object.assign({}, opt, { newCount: 5, noReview: true })) }, '新しい単語をあと 5 語'), h('button', { class: 'btn primary', onclick: opt.onExit }, '終わる')]));
    bar.style.width = '100%'; count.textContent = '';
  }
  function show() {
    while (pos < q.length && q[pos].k === 'quiz' && skipped.has(q[pos].w.w)) pos++;
    if (pos >= q.length) return finish();
    bar.style.width = Math.round(pos / q.length * 100) + '%'; count.textContent = (q.length - pos) + ' 枚';
    const it = q[pos];
    ({ intro, quiz, rev }[it.k])(it);
    document.getElementById('main').scrollTop = 0;
  }
  function intro(it) {
    const w = it.w;
    const go = h('button', { class: 'btn primary wide' }, '覚えた、次へ');
    const know = h('button', { class: 'btn ghost wide' }, 'もう知っている');
    go.onclick = next;
    know.onclick = () => { SRS.grade(w, 3); skipped.add(w.w); Store.p.today.n++; nNew++; Store.addXp(3); xp += 3; next(); };
    stage.replaceChildren(h('div', { class: 'eyebrow' }, '新しい単語'), wordCard(w), h('div', { class: 'grid2' }, know, go));
    App.keys = e => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } };
    auto(w.w);
  }
  function quiz(it) {
    const w = it.w;
    const others = shuffle(pool.filter(x => x.w !== w.w && x.ja !== w.ja && (x.pos === w.pos || Math.random() < 0.3))).slice(0, 3);
    const opts = shuffle([w].concat(others));
    const box = h('div', { class: 'choices' }), fb = h('div');
    const btns = opts.map((o, i) => h('button', { class: 'choice', onclick: () => pick(i) }, h('span', { class: 'k' }, i + 1), h('span', null, o.ja)));
    add(box, btns);
    function pick(i) {
      const ok = opts[i] === w;
      btns.forEach((b, j) => { b.disabled = true; if (opts[j] === w) b.classList.add('ok'); else if (j === i) b.classList.add('ng'); });
      if (ok) {
        if (!SRS.card(w)) { SRS.grade(w, 2); Store.p.today.n++; nNew++; Store.addXp(5); xp += 5; }
        App.keys = null; setTimeout(next, 650);
      } else {
        nMiss++; requeue({ w, k: 'quiz' }, 3);
        const go = h('button', { class: 'btn primary wide', onclick: next }, '次へ');
        fb.replaceChildren(h('div', { class: 'stack' }, wordCard(w), go));
        App.keys = e => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } };
      }
    }
    stage.replaceChildren(h('div', { class: 'eyebrow' }, 'この単語の意味は?'),
      h('div', { class: 'card wordcard' }, h('div', { class: 'headword' + (w.w.length > 16 ? ' long' : '') }, w.w), h('div', { class: 'row' }, w.ipa ? h('span', { class: 'ipa' }, w.ipa) : null, spk(w.w, { small: true }))), box, fb);
    App.keys = e => { const n = +e.key; if (n >= 1 && n <= 4) btns[n - 1].click(); };
    auto(w.w);
  }
  function rev(it) {
    const w = it.w, c = SRS.card(w) || [0, 0, 2.5, 0, 0];
    const cz = !it.again && c[3] >= 2 && Math.random() < 0.6 ? clozeOf(w) : null;
    const graded = g => {
      SRS.grade(w, g);
      if (!it.again) { nRev++; Store.p.today.r++; Store.addXp(2); xp += 2; }
      if (g === 0) { nMiss++; requeue({ w, k: 'rev', again: true }, 4); }
      next();
    };
    const gradeRow = () => {
      const labels = ['もう一度', '難しい', 'できた', '簡単'];
      const bs = labels.map((t, g) => h('button', { class: 'grade g' + g, onclick: () => graded(g) }, t, h('small', null, SRS.ivLabel(c, g))));
      App.keys = e => { const n = +e.key; if (n >= 1 && n <= 4) bs[n - 1].click(); else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bs[2].click(); } };
      return h('div', { class: 'stack-s' }, h('div', { class: 'small muted', style: { textAlign: 'center' } }, 'どのくらい思い出せましたか? 次に出す日が変わります'), h('div', { class: 'grades' }, bs));
    };
    if (cz) {
      const inp = h('input', { class: 'field', id: 'cloze-in', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': '空欄に入る語', placeholder: '空欄に入る語を入力' });
      const fb = h('div'); const check = h('button', { class: 'btn primary wide' }, '答え合わせ');
      const giveUp = h('button', { class: 'btn ghost wide' }, 'わからない');
      const judge = force => {
        const ok = !force && (sameText(inp.value, cz.answer) || sameText(inp.value, w.w));
        inp.disabled = true; inp.classList.add(ok ? 'ok' : 'ng');
        const go = h('button', { class: 'btn primary wide', onclick: () => graded(ok ? 2 : 0) }, '次へ');
        fb.replaceChildren(h('div', { class: 'stack' }, feedback(ok, null, null), wordCard(w), go));
        check.hidden = giveUp.hidden = true; auto(w.ex);
        App.keys = e => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } };
      };
      check.onclick = () => { if (inp.value.trim()) judge(false); }; giveUp.onclick = () => judge(true);
      stage.replaceChildren(h('div', { class: 'eyebrow' }, '復習 ・ 空欄に入る語は?'),
        h('div', { class: 'card stack' }, h('div', { class: 'ex-en', style: { fontSize: '1.35rem' } }, cz.before, h('span', { class: 'mk' }, '    '), cz.after), h('div', { class: 'ex-ja' }, w.exja), h('div', { class: 'small' }, 'ヒント: ', w.ja)),
        inp, h('div', { class: 'grid2' }, giveUp, check), fb);
      App.keys = e => { if (e.key === 'Enter') { e.preventDefault(); check.click(); } };
      setTimeout(() => inp.focus(), 50);
      return;
    }
    const reverse = !it.again && c[3] >= 3 && Math.random() < 0.35;
    // 音だけで思い出す復習: 文字を見れば分かる語を、聞いても分かる語にする
    const hear = !reverse && !it.again && c[3] >= 1 && Sound.sure && Math.random() < 0.3;
    const front = reverse
      ? h('div', { class: 'card wordcard' }, h('div', { class: 'small muted' }, '英語で言うと?'), h('div', { class: 'meaning', style: { fontSize: '1.6rem' } }, w.ja), h('span', { class: 'pos' }, POS[w.pos] || w.pos))
      : hear ? h('div', { class: 'card wordcard' }, h('div', { class: 'small muted' }, '文字を見ずに、音だけで意味を思い出しましょう'), h('button', { class: 'play-big', 'aria-label': 'もう一度聞く', onclick: () => Sound.say(w.w) }, icon('speaker')), h('button', { class: 'btn ghost small', onclick: () => Sound.say(w.ex) }, '例文も聞く'))
      : wordCard(w, { hideBack: true });
    const showBtn = h('button', { class: 'btn primary wide' }, '答えを見る');
    showBtn.onclick = () => { stage.replaceChildren(h('div', { class: 'eyebrow' }, it.again ? 'もう一度' : '復習'), wordCard(w), gradeRow()); if (reverse) auto(w.w); };
    stage.replaceChildren(h('div', { class: 'eyebrow' }, it.again ? 'もう一度' : hear ? '復習 ・ 聞いて思い出す' : '復習 ・ 意味を思い出してから答えを見る'), front, showBtn);
    App.keys = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showBtn.click(); } };
    if (hear) Promise.resolve(Sound.say(w.w)).then(ok => { if (ok === false && front.isConnected && !Sound.playing) front.append(h('div', { class: 'headword' }, w.w), h('div', { class: 'small muted' }, '音声が出なかったので、文字を表示しました')); }); else if (!reverse) auto(w.w);
  }
  show();
}

/* ---------- ドリル ---------- */
function feedback(ok, answer, why, extra) {
  return h('div', { class: 'fb ' + (ok ? 'ok' : 'ng') },
    h('div', { class: 'fb-h' }, icon(ok ? 'check' : 'x'), ok ? '正解' : '不正解'),
    answer ? h('div', { class: 'row', style: { flexWrap: 'nowrap', alignItems: 'flex-start' } }, h('div', { class: (isJa(answer) ? '' : 'en ') + 'grow' }, answer), isJa(answer) ? null : spk(answer, { small: true })) : null,
    why ? h('div', { class: 'small' }, why) : null, extra);
}
/* drills: [{t:'mc'|'fill'|'order'|'tr', ...}]。opt: {onDone(pct, right, total), onExit, test, onAnswer(drill, ok), title} */
function runDrills(root, drills, opt = {}) {
  if (!root.isConnected) return; // 読み込み中に別の画面へ移った
  const q = drills.map(d => ({ d, first: true }));
  const total = q.length; let pos = 0, right = 0;
  const bar = h('i'), stage = h('div', { class: 'stack' });
  root.replaceChildren(h('div', { class: 'session' },
    h('div', { class: 's-top' }, opt.onExit ? h('button', { class: 'icon-btn s', 'aria-label': 'やめる', onclick: () => { App.keys = null; Sound.stop(); opt.onExit(); } }, icon('x')) : null, h('div', { class: 'bar red' }, bar), h('span', { class: 'small muted num' }, '')), stage));
  const counter = root.querySelector('.s-top .num');

  function answered(it, ok, body) {
    if (it.first) { if (ok) right++; if (opt.onAnswer) opt.onAnswer(it.d, ok); }
    if (!ok && it.first && !opt.test) q.push({ d: it.d, first: false });
    const go = h('button', { class: 'btn primary wide' }, pos + 1 >= q.length ? '結果を見る' : '次へ');
    go.onclick = () => { pos++; show(); };
    const askAi = opt.test ? null : h('button', { class: 'btn ghost small ai-only', onclick: () => AI.explain(describe(it.d), 'この問題の答えがなぜそうなるのか、もう少し詳しく教えてください。') }, icon('bulb'), 'AI 先生に聞く');
    stage.append(body, h('div', { class: 'row' }, askAi), go);
    App.keys = e => { if (e.key === 'Enter' && !Sheet.isOpen) { e.preventDefault(); go.click(); } };
    go.focus({ preventScroll: true });
    if (Store.p.xp != null && ok && it.first && !opt.test) Store.addXp(3);
  }
  function describe(d) {
    if (d.t === 'mc') return '問題: ' + d.q + '\n選択肢: ' + d.c.join(' / ') + '\n正解: ' + d.c[d.a] + (d.why ? '\n解説: ' + d.why : '');
    if (d.t === 'fill') return '問題: ' + d.q + '\n正解: ' + d.a.join(' / ') + (d.why ? '\n解説: ' + d.why : '');
    if (d.t === 'order') return '日本語: ' + d.ja + '\n正解の英文: ' + d.en;
    return '日本語: ' + d.ja + '\n模範解答: ' + d.a.join(' / ');
  }
  function show() {
    if (pos >= q.length) {
      App.keys = null;
      const pct = Math.round(right / total * 100);
      if (opt.onDone) opt.onDone(pct, right, total, stage); return;
    }
    bar.style.width = Math.round(pos / q.length * 100) + '%'; counter.textContent = (pos + 1) + ' / ' + q.length;
    const it = q[pos];
    stage.replaceChildren(it.first ? null : h('div', { class: 'eyebrow' }, 'もう一度挑戦'), it.d.pre && it.d.t !== 'mc' ? h('div', { class: 'eyebrow' }, it.d.pre) : null);
    Sound.stop();
    ({ mc, fill, order, tr, dict }[it.d.t] || mc)(it);
    document.getElementById('main').scrollTop = 0;
  }
  function mc(it) {
    const d = it.d;
    const order = shuffle(d.c.map((_, i) => i));
    const btns = order.map((ci, i) => h('button', { class: 'choice', onclick: () => pick(i) }, h('span', { class: 'k' }, i + 1), h('span', { class: isJa(d.c[ci]) ? '' : 'en', style: isJa(d.c[ci]) ? null : { fontSize: '1.12rem' } }, d.c[ci])));
    const dunno = opt.test ? h('button', { class: 'btn ghost', onclick: () => pick(-1) }, 'わからない') : null;
    function pick(i) {
      const ok = i >= 0 && order[i] === d.a;
      btns.forEach((b, j) => { b.disabled = true; if (order[j] === d.a && !opt.test) b.classList.add('ok'); else if (j === i && !opt.test) b.classList.add('ng'); });
      if (dunno) dunno.remove();
      if (opt.test) { if (it.first) { if (ok) right++; if (opt.onAnswer) opt.onAnswer(d, ok); } pos++; setTimeout(() => { if (stage.isConnected) show(); }, 150); return; }
      answered(it, ok, feedback(ok, ok ? null : d.c[d.a], d.why));
    }
    stage.append(d.pre ? h('div', { class: 'eyebrow' }, d.pre) : null, d.ctx ? d.ctx() : null, h('div', { class: 'q-prompt' + (isJa(d.q) ? '' : ' en') }, d.q, d.say ? [' ', spk(d.say, { small: true })] : null), h('div', { class: 'choices' }, btns), dunno);
    if (d.auto && d.say) Sound.say(d.say);
    App.keys = e => { const n = +e.key; if (n >= 1 && n <= btns.length && !btns[0].disabled) btns[n - 1].click(); };
  }
  function fill(it) {
    const d = it.d;
    const inp = h('input', { class: 'field', id: 'fill-in', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': '空欄に入る語', placeholder: '空欄に入る語を入力' });
    const check = h('button', { class: 'btn primary wide' }, '答え合わせ');
    check.onclick = () => {
      if (!inp.value.trim()) return;
      const ok = d.a.some(a => sameText(a, inp.value));
      inp.disabled = true; inp.classList.add(ok ? 'ok' : 'ng'); check.remove();
      answered(it, ok, feedback(ok, d.q.includes('___') ? d.q.replace(/_{2,}/, d.a[0]).replace(/\s*\([^)]*\)/, '') : d.a[0], d.why));
    };
    stage.append(h('div', { class: 'eyebrow' }, '空欄をうめる'), h('div', { class: 'q-prompt en' }, d.q), inp, check);
    App.keys = e => { if (e.key === 'Enter') { e.preventDefault(); check.click(); } };
    setTimeout(() => inp.focus(), 50);
  }
  function order(it) {
    const d = it.d, words = d.en.split(/\s+/);
    let bank = shuffle(words.map((t, i) => ({ t, i })));
    if (words.length > 1 && bank.every((b, i) => b.i === i)) bank.reverse();
    const picked = [];
    const slot = h('div', { class: 'tokens slot', 'aria-label': 'あなたの答え' }), pool = h('div', { class: 'tokens' });
    const check = h('button', { class: 'btn primary wide', disabled: true }, '答え合わせ');
    let locked = false;
    function draw() {
      slot.replaceChildren(...picked.map((b, k) => h('button', { class: 'tok', onclick: () => { if (locked) return; picked.splice(k, 1); draw(); } }, b.t)));
      pool.replaceChildren(...bank.map(b => h('button', { class: 'tok' + (picked.includes(b) ? ' used' : ''), disabled: picked.includes(b), onclick: () => { if (locked) return; picked.push(b); draw(); } }, b.t)));
      check.disabled = picked.length !== words.length;
    }
    check.onclick = () => {
      locked = true; check.remove();
      const ok = sameText(picked.map(b => b.t).join(' '), d.en);
      answered(it, ok, feedback(ok, d.en, d.why));
    };
    stage.append(h('div', { class: 'eyebrow' }, '並べ替えて英文を作る'), h('div', { class: 'q-prompt' }, d.ja), slot, pool, check);
    draw();
    App.keys = e => { if (e.key === 'Enter' && !check.disabled) { e.preventDefault(); check.click(); } else if (e.key === 'Backspace' && !locked && picked.length) { picked.pop(); draw(); } };
  }
  /* 書き取り: 1 文を聞いて書く。8 割以上合えば正解 */
  function dict(it) {
    const d = it.d, play = r => Sound.lines([{ text: d.en, voice: d.voice }], { rate: r });
    const ta = h('textarea', { class: 'field', id: 'dict-q', rows: '2', autocapitalize: 'off', spellcheck: 'false', 'aria-label': '聞こえた英文', placeholder: '聞こえたとおりに入力' });
    const check = h('button', { class: 'btn primary wide' }, '答え合わせ');
    check.onclick = () => {
      if (!ta.value.trim()) return;
      ta.disabled = true; check.remove();
      const v = diffView(d.en, ta.value), ok = v.score >= 0.8;
      answered(it, ok, h('div', { class: 'fb ' + (ok ? 'ok' : 'ng') }, h('div', { class: 'fb-h' }, icon(ok ? 'check' : 'x'), ok ? '聞き取れました' : 'もう少し', h('span', { class: 'small num' }, '一致 ' + Math.round(v.score * 100) + '%')), v.el, h('div', { class: 'small muted' }, d.ja)));
    };
    stage.append(h('div', { class: 'eyebrow' }, '聞いて書き取る'), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => play(1) }, icon('speaker'), '聞く'), h('button', { class: 'btn ghost', onclick: () => play(0.75) }, 'ゆっくり聞く')), ta, check);
    App.keys = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); check.click(); } };
    play(1); setTimeout(() => ta.focus(), 50);
  }
  function tr(it) {
    const d = it.d;
    const ta = h('textarea', { class: 'field', id: 'tr-in', rows: '2', autocapitalize: 'off', spellcheck: 'false', 'aria-label': '英語で入力', placeholder: '英語で入力' });
    const check = h('button', { class: 'btn primary grow' }, '答え合わせ');
    const mic = micBtn(t => { ta.value = t; }, t => { ta.value = t; });
    check.onclick = () => {
      if (!ta.value.trim()) return;
      ta.disabled = true; check.remove(); mic.remove();
      if (d.a.some(a => sameText(a, ta.value))) return answered(it, true, feedback(true, d.a[0], d.why));
      // 模範解答と一致しないときは、自分で判定する (AI があれば AI にも聞ける)
      const models = h('div', { class: 'card flat stack-s' }, h('div', { class: 'eyebrow' }, '模範解答'), d.a.slice(0, 3).map(a => h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, h('div', { class: 'en grow', style: { fontSize: '1.12rem' } }, a), spk(a, { small: true }))), d.why ? h('div', { class: 'small muted' }, d.why) : null);
      const verdict = h('div', { class: 'small' });
      const yes = h('button', { class: 'btn' }, '合っていた'), no = h('button', { class: 'btn' }, '違っていた');
      const ai = h('button', { class: 'btn ghost ai-only' }, icon('bulb'), 'AI に判定してもらう');
      const row = h('div', { class: 'stack-s' }, h('div', { class: 'small muted' }, '模範解答と一字一句同じでなくても、意味と文法が合っていれば正解です。'), h('div', { class: 'row' }, yes, no, ai), verdict);
      const settle = ok => { row.remove(); answered(it, ok, feedback(ok, null, null)); };
      yes.onclick = () => settle(true); no.onclick = () => settle(false);
      ai.onclick = async () => {
        ai.disabled = true; verdict.replaceChildren(h('span', { class: 'spinner' }));
        try {
          const t = await AI.ask('日本人の英語学習者の英訳を採点してください。\n日本語: ' + d.ja + '\n模範解答: ' + d.a.join(' / ') + '\n学習者の答え: ' + ta.value + '\n\n意味が合っていて文法的に正しく自然なら正解です。1 行目に「正解」か「不正解」だけを書き、2 行目以降に日本語で 2 文以内の理由と、直すならどう直すかを書いてください。Markdown は使わないでください。');
          verdict.textContent = t;
        } catch (e) { verdict.textContent = AI.err(e); ai.disabled = false; }
      };
      stage.append(models, row);
      App.keys = null;
    };
    stage.append(h('div', { class: 'eyebrow' }, '英語にする'), h('div', { class: 'q-prompt' }, d.ja), ta, h('div', { class: 'row' }, mic, check));
    App.keys = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); check.click(); } };
    setTimeout(() => ta.focus(), 50);
  }
  show();
}

/* 終了画面をまとめて作る */
function resultBox(stage, pct, right, total, o) {
  const pass = pct >= 70;
  stage.replaceChildren(h('div', { class: 'card done-box' },
    pass ? hanamaru(true) : null,
    h('div', { class: 'big-score num' }, pct, h('span', { style: { fontSize: '1.2rem' } }, '%')),
    h('p', null, total + ' 問中 ' + right + ' 問正解'),
    h('p', { class: 'muted small' }, pass ? (o.passMsg || 'よくできました。') : (o.failMsg || '70% 以上で完了です。解説を読み直して、もう一度挑戦しましょう。')),
    h('div', { class: 'row', style: { justifyContent: 'center', marginTop: '8px' } }, o.buttons)));
}

/* 苦手の再出題。間違えたものを翌日にもう一度出し、正解したら 3 日後・7 日後に確かめ、3 回続けて正解で卒業。
   キー: 「レッスンid:番号」= 文法ドリル / L|id|i = リスニングの設問 / R|id|i = リーディングの設問 / D|id|i = 書き取りの行 / P|id|i = 発音のペア。
   話す・書くで直された文は Store.p.fix に入り、F|id として同じ流れに乗る。 */
function scriptLines(it) { const mono = it.lines.every(l => l.sp === it.lines[0].sp); return it.lines.map(l => ({ text: l.en, voice: mono ? undefined : VOICE[l.sp] })); }
function audioCtx(it) {
  const ls = h('div', { class: 'lines' }, it.lines.map(l => h('div', { class: 'line ' + (l.sp === 'B' ? 'b' : 'a') }, h('span', { class: 'who' }, l.sp), h('div', null, h('div', { class: 'en' }, l.en)))));
  ls.hidden = true;
  return h('div', { class: 'card flat stack-s' }, h('div', { class: 'row' },
    h('button', { class: 'btn small tts-only', onclick: () => Sound.lines(scriptLines(it), {}) }, icon('speaker'), '音声を聞く'),
    h('button', { class: 'btn small ghost', onclick: e => { ls.hidden = !ls.hidden; e.currentTarget.textContent = ls.hidden ? 'スクリプトを見る' : 'スクリプトを隠す'; } }, 'スクリプトを見る')), ls);
}
function textCtx(it, open) {
  return h('details', { class: 'card flat', open: open ? '' : null }, h('summary', { style: { fontWeight: 700, cursor: 'pointer' } }, '本文を読む: ', h('span', { class: 'en' }, it.title)),
    h('div', { class: 'stack', style: { marginTop: '10px' } }, it.paras.map(p => h('div', { class: 'en', style: { whiteSpace: 'pre-line' } }, p.en))));
}
const Miss = {
  add(lessonId, i) { if (i >= 0) this.addKey(lessonId + ':' + i); },
  addKey(k) { Store.p.miss[k] = { d: today() + 1, n: 0, c: Date.now(), u: Date.now() }; Store.touch(); },
  /* 話す・書くで直された文をためる (新しい順に 40 件まで) */
  addFix(bad, good, note) {
    bad = String(bad || '').trim(); good = String(good || '').trim();
    if (!bad || !good || sameText(bad, good) || good.length > 300) return;
    const f = Store.p.fix; if (f.some(x => sameText(x.bad, bad))) return;
    f.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), bad, good, note: String(note || '').trim().slice(0, 200), d: today() + 1, n: 0, u: Date.now() }); if (f.length > 40) f.length = 40;
  },
  due() { const t = today(), m = Store.p.miss || {}; return Object.keys(m).filter(k => m[k].d <= t).concat((Store.p.fix || []).filter(x => x.d <= t).map(x => 'F|' + x.id)); },
  count() { return Object.keys(Store.p.miss || {}).length + (Store.p.fix || []).length; },
  entry(k) { return k.startsWith('F|') ? (Store.p.fix || []).find(x => x.id === k.slice(2)) : Store.p.miss[k]; },
  drop(k) {
    const p = Store.p, now = Date.now(), old = now - 180 * 864e5;
    if (k.startsWith('F|')) { p.fix = p.fix.filter(x => x.id !== k.slice(2)); (p.fz || (p.fz = {}))[k.slice(2)] = now; for (const i in p.fz) if (p.fz[i] < old) delete p.fz[i]; }
    else { delete p.miss[k]; (p.mz || (p.mz = {}))[k] = now; for (const i in p.mz) if (p.mz[i] < old) delete p.mz[i]; }
  },
  async build(k) {
    if (k.startsWith('F|')) { const x = this.entry(k); return x ? { t: 'tr', ja: '前に直された文です。自然な英語に書き直しましょう。\n' + x.bad, a: [x.good], why: x.note, pre: '話す・書くで直された文' } : null; }
    if (k.indexOf('|') < 0) {
      const cut = k.lastIndexOf(':'), id = k.slice(0, cut), i = +k.slice(cut + 1);
      const meta = App.idx.grammar.find(x => x.id === id), L = meta && (await Data.grammar(meta.lv)).find(x => x.id === id);
      return L && L.drills[i] ? Object.assign({}, L.drills[i], { pre: '文法: ' + L.title }) : null;
    }
    const [kind, id, n] = k.split('|'), i = +n;
    if (kind === 'L' || kind === 'D') {
      const it = id.startsWith('ai-') ? Gen.find('l', id) : (await Data.listening()).find(x => x.id === id); if (!it) return null;
      if (kind === 'D') { const l = it.lines[i]; return l ? { t: 'dict', en: l.en, ja: l.ja, voice: scriptLines(it)[i].voice, pre: '書き取り: ' + it.title } : null; }
      return it.qs[i] ? Object.assign({ t: 'mc' }, it.qs[i], { pre: 'リスニング: ' + it.title, ctx: () => audioCtx(it) }) : null;
    }
    if (kind === 'R') { const it = id.startsWith('ai-') ? Gen.find('rd', id) : (await Data.reading()).find(x => x.id === id); return it && it.qs[i] ? Object.assign({ t: 'mc' }, it.qs[i], { pre: 'リーディング: ' + (it.titleJa || it.title), ctx: () => textCtx(it) }) : null; }
    if (kind === 'P') { const it = (await Data.pron()).find(x => x.id === id), pr = it && it.pairs && it.pairs[i]; if (!pr) return null; const a = Math.random() < 0.5 ? 0 : 1; return { t: 'mc', q: 'どちらに聞こえますか?', c: [pr.a, pr.b], a, say: [pr.a, pr.b][a], auto: true, why: pr.a + ' ' + pr.ia + ' / ' + pr.b + ' ' + pr.ib, pre: '発音: ' + it.title }; }
    return null;
  },
  async session(root, onExit) {
    root.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spinner' })));
    const keys = this.due().slice(0, 15), drills = [];
    try { for (const k of keys) { const d = await this.build(k); if (d) { d._k = k; drills.push(d); } else this.drop(k); } }
    catch (e) { if (root.isConnected) root.replaceChildren(h('div', { class: 'card empty' }, '問題を読み込めませんでした。')); return; }
    if (!root.isConnected) return;
    if (!drills.length) { Store.saveP(); root.replaceChildren(h('div', { class: 'session' }, doneBox('やり直す問題はありません', h('p', { class: 'muted' }, '間違えた問題は、翌日からここに出てきます。'), [h('button', { class: 'btn primary', onclick: onExit }, '戻る')]))); return; }
    runDrills(root, drills, {
      onExit,
      onAnswer: (d, ok) => { const m = this.entry(d._k); if (!m) return; m.u = Date.now(); if (ok) { m.n++; if (m.n >= 3) this.drop(d._k); else m.d = today() + [3, 7][m.n - 1]; } else { m.n = 0; m.d = today() + 1; } },
      onDone: (pct, right, total, stage) => { Store.addXp(10); Store.saveP(); resultBox(stage, pct, right, total, { passMsg: '+10 XP。正解した問題は、日をあけてもう一度だけ確かめます。', failMsg: '+10 XP。間違えた問題は、明日もう一度出します。', buttons: [h('button', { class: 'btn primary', onclick: onExit }, '終わる')] }); }
    });
  }
};
